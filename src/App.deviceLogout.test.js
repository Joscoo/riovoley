import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { getCurrentUser } from './config/supabase';
import { authSessionService } from './features/auth-session/authSessionService';
import { mobileDeviceRepository } from './shared/infrastructure/mobile';
import { initializePushForAuthenticatedUser, teardownPushForAuthenticatedUser, subscribeToPushRegistration } from './shared/platform';

jest.mock('react-router-dom', () => {
  const React = require('react'); const navigate = jest.fn();
  return { BrowserRouter: ({ children }) => <>{children}</>, Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>,
    Routes: ({ children }) => React.Children.toArray(children).find(c => c.props.path === '/') || null,
    Route: ({ element }) => element, useLocation: () => ({ pathname: '/' }), useNavigate: () => navigate };
}, { virtual: true });
jest.mock('./components/HomePage', () => () => <h1>Fixture home</h1>);
jest.mock('./config/supabase', () => ({ getCurrentUser: jest.fn() }));
jest.mock('./features/auth-session/authSessionService', () => ({ authSessionService: { signOut: jest.fn() } }));
jest.mock('./features/auth-profile', () => ({ useUserProfile: user => ({ profile: user ? { role: 'estudiante' } : null }) }));
jest.mock('./features/notifications', () => ({ NotificationBell: () => null }));
jest.mock('./shared/infrastructure/mobile', () => ({ mobileDeviceRepository: { upsertDeviceToken: jest.fn(), deactivateDeviceToken: jest.fn() } }));
jest.mock('./shared/ui', () => ({ RenderProfileProvider: ({ children }) => <>{children}</>, Card: ({ children }) => <section>{children}</section>, Button: ({ children, ...props }) => <button {...props}>{children}</button>,
  iconRegistry: { roles: { estudiante: () => null, entrenador: () => null, administrador: () => null }, users: () => null },
  semanticCatalog: { UI_LABELS: { myProfile: 'Mi perfil' }, PANEL_LABELS: { trainer: 'Entrenador', admin: 'Administrador' } }, getRoleLabel: role => role }));
jest.mock('./contexts/ToastContext', () => { const toast = { info: jest.fn(), warning: jest.fn(), error: jest.fn() }; return { ToastProvider: ({ children }) => <>{children}</>, useToast: () => toast }; });
jest.mock('./shared/platform', () => ({
  initializeMobileAppBridge: jest.fn().mockResolvedValue(undefined), initializeOtaUpdates: jest.fn().mockResolvedValue(undefined), notifyOtaAppReady: jest.fn().mockResolvedValue(undefined),
  subscribeToOtaState: jest.fn(() => () => {}), subscribeToDeepLinks: jest.fn(() => () => {}), subscribeToPushRegistration: jest.fn(), subscribeToForegroundPushNotifications: jest.fn(() => () => {}),
  initializePushForAuthenticatedUser: jest.fn().mockResolvedValue(undefined), teardownPushForAuthenticatedUser: jest.fn().mockResolvedValue(undefined),
  checkForAppUpdate: jest.fn(), downloadAppUpdate: jest.fn(), applyAppUpdate: jest.fn(),
}));
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
let events, errorSpy;
beforeEach(() => {
  events = []; errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  getCurrentUser.mockResolvedValue({ id: 'fixture-owner' });
  initializePushForAuthenticatedUser.mockResolvedValue(undefined);
  teardownPushForAuthenticatedUser.mockResolvedValue(undefined);
  subscribeToPushRegistration.mockImplementation(callback => { callback('synthetic-device-token'); return () => {}; });
  mobileDeviceRepository.upsertDeviceToken.mockResolvedValue(undefined);
  mobileDeviceRepository.deactivateDeviceToken.mockImplementation(async () => { events.push('deactivate'); });
  authSessionService.signOut.mockImplementation(async () => { events.push('signOut'); });
});
afterEach(() => errorSpy.mockRestore());
async function open() { render(<App />); await screen.findByRole('heading', { name: 'Fixture home' }); await waitFor(() => expect(mobileDeviceRepository.upsertDeviceToken).toHaveBeenCalled()); }
const logout = () => fireEvent.click(screen.getByText('Cerrar Sesión'));

test('actual App/Navbar deactivates the device before clearing Auth', async () => {
  await open(); logout(); await waitFor(() => expect(authSessionService.signOut).toHaveBeenCalledTimes(1));
  expect(events).toEqual(['deactivate', 'signOut']);
});
test('logout waits for pending registration before deactivating', async () => {
  const pending = deferred(); mobileDeviceRepository.upsertDeviceToken.mockReturnValue(pending.promise);
  await open(); logout(); expect(authSessionService.signOut).not.toHaveBeenCalled(); expect(mobileDeviceRepository.deactivateDeviceToken).not.toHaveBeenCalled();
  await act(async () => pending.resolve()); await waitFor(() => expect(authSessionService.signOut).toHaveBeenCalledTimes(1));
  expect(events).toEqual(['deactivate', 'signOut']);
});
test('logout waits for device deactivation and ignores duplicate clicks', async () => {
  const pending = deferred(); mobileDeviceRepository.deactivateDeviceToken.mockImplementation(() => { events.push('deactivate'); return pending.promise; });
  await open(); logout(); logout(); await waitFor(() => expect(mobileDeviceRepository.deactivateDeviceToken).toHaveBeenCalledTimes(1));
  expect(authSessionService.signOut).not.toHaveBeenCalled(); await act(async () => pending.resolve());
  await waitFor(() => expect(authSessionService.signOut).toHaveBeenCalledTimes(1)); expect(events).toEqual(['deactivate', 'signOut']);
});
test('deactivation failure still permits local Auth logout', async () => {
  mobileDeviceRepository.deactivateDeviceToken.mockImplementation(async () => { events.push('deactivate'); throw Error('synthetic offline failure'); });
  await open(); logout(); await waitFor(() => expect(authSessionService.signOut).toHaveBeenCalledTimes(1));
  expect(events).toEqual(['deactivate', 'signOut']);
});
test('failed Auth logout can be retried without losing the visible session', async () => {
  authSessionService.signOut.mockRejectedValueOnce(Error('synthetic Auth failure'));
  await open(); logout(); await waitFor(() => expect(authSessionService.signOut).toHaveBeenCalledTimes(1));
  expect(screen.getByText('Cerrar Sesión')).toBeInTheDocument();
  logout(); await waitFor(() => expect(authSessionService.signOut).toHaveBeenCalledTimes(2));
  await waitFor(() => expect(screen.queryByText('Cerrar Sesión')).not.toBeInTheDocument());
});
test('a late native token does not start a new registration during logout', async () => {
  let registrationCallback;
  subscribeToPushRegistration.mockImplementation(callback => { registrationCallback = callback; callback('synthetic-device-token'); return () => {}; });
  const pending = deferred(); mobileDeviceRepository.upsertDeviceToken.mockReturnValue(pending.promise);
  await open(); logout(); await act(async () => registrationCallback('synthetic-late-token'));
  expect(mobileDeviceRepository.upsertDeviceToken).toHaveBeenCalledTimes(1);
  await act(async () => pending.resolve()); await waitFor(() => expect(authSessionService.signOut).toHaveBeenCalledTimes(1));
  expect(events).toEqual(['deactivate', 'signOut']);
});
