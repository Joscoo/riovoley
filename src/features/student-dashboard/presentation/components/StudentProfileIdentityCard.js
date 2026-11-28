import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { FaIdCard, FaImage, FaSave, FaSyncAlt, FaUserCircle } from 'react-icons/fa';
import { gamificationService, IdentityPortrait } from '../../../gamification';
import { getAvatarStyleMeta } from '../../../gamification/domain/avatarCatalog';
import { buildAvatarUrl } from '../../../gamification/domain/buildAvatarUrl';
import { Button, Card, EmptyState, SectionHeader } from '../../../../shared/ui';

const MAX_PHOTO_SIZE_BYTES = 4 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const buildAvatarPreviewUrl = ({ identity, userId, avatarStyle, avatarModelSlug, equipment }) =>
  buildAvatarUrl({
    seed: `${identity?.studentId || userId || 'student'}-${identity?.displayName || identity?.realName || 'estudiante'}`,
    style: avatarStyle,
    modelSlug: avatarModelSlug,
    equipment,
  });

const buildInitialState = (identity) => ({
  nickname: identity?.nickname || '',
  selectedTitleSlug: identity?.selectedTitleSlug || '',
  selectedAvatarStyle: identity?.avatarStyle || 'adventurer-neutral',
  selectedAvatarModelSlug: identity?.avatarModelSlug || '',
  selectedProfileImageMode: identity?.profileImageMode || 'avatar',
  profilePhotoPreviewUrl: identity?.profilePhotoUrl || '',
});

const StudentProfileIdentityCard = ({ userId, gamification, onIdentityUpdated, loading = false, view = 'foto' }) => {
  const isAvatar = view === 'avatar';
  const title = isAvatar ? 'Elige tu avatar' : 'Foto y apodo';
  const identity = gamification?.identity || null;
  const cosmetics = gamification?.cosmetics || { equipment: {}, equippedItems: {} };
  const [formState, setFormState] = useState(() => buildInitialState(identity));
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [removeProfilePhoto, setRemoveProfilePhoto] = useState(false);
  const [savingIdentity, setSavingIdentity] = useState(false);
  const [message, setMessage] = useState(null);
  const photoInputRef = useRef(null);
  const blobPreviewUrlRef = useRef('');

  useEffect(() => {
    setFormState(buildInitialState(identity));
    setProfilePhotoFile(null);
    setRemoveProfilePhoto(false);
    if (blobPreviewUrlRef.current) {
      URL.revokeObjectURL(blobPreviewUrlRef.current);
      blobPreviewUrlRef.current = '';
    }
  }, [identity]);

  useEffect(() => () => {
    if (blobPreviewUrlRef.current) {
      URL.revokeObjectURL(blobPreviewUrlRef.current);
    }
  }, []);

  const unlockedTitles = useMemo(
    () => (identity?.availableTitles || []).filter((title) => title.isUnlocked),
    [identity]
  );

  const models = identity?.avatarModelsByStyle?.[formState.selectedAvatarStyle]
    || ((identity?.avatarStyle || 'adventurer-neutral') === formState.selectedAvatarStyle ? identity?.avatarModelOptions : null);
  const availableAvatarModels = models?.available;
  const blockedAvatarModels = models?.blocked || [];

  const selectedAvatarModelSlug = useMemo(() => {
    if (availableAvatarModels?.some((model) => model.slug === formState.selectedAvatarModelSlug)) {
      return formState.selectedAvatarModelSlug;
    }
    return availableAvatarModels?.[0]?.slug || formState.selectedAvatarModelSlug || '';
  }, [availableAvatarModels, formState.selectedAvatarModelSlug]);

  useEffect(() => {
    if (selectedAvatarModelSlug !== formState.selectedAvatarModelSlug) {
      setFormState((prev) => ({ ...prev, selectedAvatarModelSlug }));
    }
  }, [selectedAvatarModelSlug, formState.selectedAvatarModelSlug]);

  const hasProfilePhoto = Boolean(formState.profilePhotoPreviewUrl);
  const previewAvatarUrl = useMemo(
    () => buildAvatarPreviewUrl({
      identity,
      userId,
      avatarStyle: formState.selectedAvatarStyle,
      avatarModelSlug: selectedAvatarModelSlug,
      equipment: cosmetics.equipment,
    }),
    [cosmetics.equipment, formState.selectedAvatarStyle, identity, selectedAvatarModelSlug, userId]
  );
  const previewProfileImageUrl = formState.selectedProfileImageMode === 'photo' && formState.profilePhotoPreviewUrl
    ? formState.profilePhotoPreviewUrl
    : previewAvatarUrl;
  const selectedTitle = unlockedTitles.find((title) => title.slug === formState.selectedTitleSlug) || null;
  const selectedStyleMeta = getAvatarStyleMeta(formState.selectedAvatarStyle);
  const previewName = formState.nickname.trim() || identity?.realName || identity?.displayName || 'Estudiante';

  const hasChanges = Boolean(
    profilePhotoFile
    || removeProfilePhoto
    || formState.nickname !== (identity?.nickname || '')
    || formState.selectedTitleSlug !== (identity?.selectedTitleSlug || '')
    || formState.selectedAvatarStyle !== (identity?.avatarStyle || 'adventurer-neutral')
    || selectedAvatarModelSlug !== (identity?.avatarModelSlug || '')
    || formState.selectedProfileImageMode !== (identity?.profileImageMode || 'avatar')
  );

  const updateFormField = (name, value) => {
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfilePhotoChange = (event) => {
    const nextFile = event.target.files?.[0];
    event.target.value = '';

    if (!nextFile) return;

    if (!ALLOWED_PHOTO_TYPES.has(nextFile.type)) {
      setMessage({ tone: 'warning', text: 'La foto debe estar en formato JPG, PNG o WEBP.' });
      return;
    }

    if (Number(nextFile.size || 0) > MAX_PHOTO_SIZE_BYTES) {
      setMessage({ tone: 'warning', text: 'La foto no puede superar los 4 MB.' });
      return;
    }

    if (blobPreviewUrlRef.current) {
      URL.revokeObjectURL(blobPreviewUrlRef.current);
    }

    const nextPreviewUrl = URL.createObjectURL(nextFile);
    blobPreviewUrlRef.current = nextPreviewUrl;
    setProfilePhotoFile(nextFile);
    setRemoveProfilePhoto(false);
    setMessage(null);
    setFormState((prev) => ({
      ...prev,
      selectedProfileImageMode: 'photo',
      profilePhotoPreviewUrl: nextPreviewUrl,
    }));
  };

  const handleRemoveProfilePhoto = () => {
    if (blobPreviewUrlRef.current) {
      URL.revokeObjectURL(blobPreviewUrlRef.current);
      blobPreviewUrlRef.current = '';
    }

    setProfilePhotoFile(null);
    setRemoveProfilePhoto(Boolean(identity?.profilePhotoUrl));
    setMessage(null);
    setFormState((prev) => ({
      ...prev,
      profilePhotoPreviewUrl: '',
      selectedProfileImageMode: 'avatar',
    }));
  };

  const handleSaveIdentity = async () => {
    if (!userId || !identity) return;

    setSavingIdentity(true);
    setMessage(null);

    try {
      const updatedGamification = await gamificationService.updateStudentIdentity({
        userId,
        nickname: formState.nickname,
        selectedTitleSlug: formState.selectedTitleSlug || null,
        avatarStyle: formState.selectedAvatarStyle,
        avatarModelSlug: selectedAvatarModelSlug || null,
        profileImageMode: formState.selectedProfileImageMode,
        profilePhotoFile,
        removeProfilePhoto,
      });

      if (typeof onIdentityUpdated === 'function') {
        onIdentityUpdated(updatedGamification);
      }

      setMessage({ tone: 'success', text: 'Guardamos los cambios de tu perfil.' });
    } catch (error) {
      console.error('Error actualizando identidad del estudiante:', error);
      setMessage({
        tone: 'warning',
        text: error?.message || 'No pudimos guardar los cambios. Intenta de nuevo.',
      });
    } finally {
      setSavingIdentity(false);
    }
  };

  if (!identity) {
    return (
      <Card className="border-cyan-300/20 bg-black/30" padding="lg">
        <SectionHeader
          title={title}
          icon={<FaIdCard />}
        />
        <EmptyState
          title="Tu perfil aún no está listo"
          description="Vuelve a cargar el panel en unos segundos para personalizar tu perfil."
        />
      </Card>
    );
  }

  return (
    <Card className="border-cyan-300/20 bg-black/30" padding="lg">
      <SectionHeader
        title={title}
        subtitle={isAvatar ? 'Elige el personaje que quieres mostrar en tu perfil.' : 'Cambia tu foto, apodo y título.'}
        icon={<FaIdCard />}
      />

      <div className="grid gap-4 desktop:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-2xl border border-cyan-300/20 bg-cyan-950/20 p-4 desktop:self-start">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-100">Vista previa</p>
          <div className="mt-3 flex items-center gap-4">
            <IdentityPortrait
              imageUrl={previewProfileImageUrl}
              displayName={previewName}
              equipment={cosmetics.equipment}
              equippedItems={cosmetics.equippedItems}
              size="md"
              showBadgeLabel
            />
            <div className="min-w-0 space-y-1">
              <p className="break-words text-lg font-black text-white">{previewName}</p>
              {selectedTitle && <p className="text-sm font-semibold text-rv-gold">{selectedTitle.name}</p>}
              <p className="text-sm text-slate-300">
                {formState.selectedProfileImageMode === 'photo'
                  ? 'Foto de perfil'
                  : availableAvatarModels?.find((model) => model.slug === selectedAvatarModelSlug)?.name || selectedStyleMeta?.name || 'Avatar'}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-label="Foto de perfil"
            className="hidden"
            onChange={handleProfilePhotoChange}
          />

          <div className="grid gap-4">
            {!isAvatar && (
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <span className="text-sm font-bold text-white">Foto de perfil</span>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" size="sm" onClick={() => photoInputRef.current?.click()}>
                      <FaImage className="mr-2" />
                      {hasProfilePhoto ? 'Cambiar foto' : 'Subir foto'}
                    </Button>
                    {hasProfilePhoto ? (
                      <Button variant="secondary" size="sm" onClick={handleRemoveProfilePhoto}>
                        <FaUserCircle className="mr-2" />
                        Quitar foto
                      </Button>
                    ) : null}
                  </div>
                  <span className="text-xs text-slate-400">JPG, PNG o WEBP. Máximo 4 MB.</span>
                </div>

                <div className="grid gap-2">
                  <span className="text-sm font-bold text-white">Imagen principal</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateFormField('selectedProfileImageMode', 'avatar')}
                      aria-pressed={formState.selectedProfileImageMode === 'avatar'}
                      className={`min-h-10 rounded-full border px-3 py-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold ${
                        formState.selectedProfileImageMode === 'avatar'
                          ? 'border-rv-gold/60 bg-rv-gold/15 text-white'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      Usar avatar
                    </button>
                    <button
                      type="button"
                      onClick={() => hasProfilePhoto && updateFormField('selectedProfileImageMode', 'photo')}
                      disabled={!hasProfilePhoto}
                      aria-pressed={formState.selectedProfileImageMode === 'photo'}
                      className={`min-h-10 rounded-full border px-3 py-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold ${
                        formState.selectedProfileImageMode === 'photo'
                          ? 'border-cyan-300/60 bg-cyan-400/15 text-white'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 disabled:cursor-not-allowed disabled:opacity-45'
                      }`}
                    >
                      Usar foto
                    </button>
                  </div>
                </div>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-white">Apodo</span>
                  <input
                    type="text"
                    value={formState.nickname}
                    onChange={(event) => updateFormField('nickname', event.target.value)}
                    maxLength={24}
                    className="min-h-[46px] rounded-2xl border border-white/10 bg-slate-950/85 px-4 text-sm font-semibold text-white outline-none transition focus:border-rv-gold/45"
                    placeholder="Ej: Rayo Leo"
                  />
                  <span className="text-xs text-slate-400">Tu apodo se verá en la clasificación. Usa entre 3 y 24 caracteres.</span>
                </label>

                <label className="grid gap-2">
                  <span className="text-sm font-bold text-white">Título visible</span>
                  <select
                    value={formState.selectedTitleSlug}
                    onChange={(event) => updateFormField('selectedTitleSlug', event.target.value)}
                    className="min-h-[46px] rounded-2xl border border-white/10 bg-slate-950/85 px-4 text-sm font-semibold text-white outline-none transition focus:border-rv-gold/45"
                  >
                    <option value="">Sin título</option>
                    {unlockedTitles.map((title) => (
                      <option key={title.slug} value={title.slug}>
                        {title.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            {isAvatar && (
              <div className="grid gap-4">
                {formState.selectedProfileImageMode === 'photo' && (
                  <Button variant="secondary" className="justify-self-start" onClick={() => updateFormField('selectedProfileImageMode', 'avatar')}>
                    Usar mi avatar en el perfil
                  </Button>
                )}
                <label className="grid gap-2">
                  <span className="text-sm font-bold text-white">Estilo del avatar</span>
                  <select
                    value={formState.selectedAvatarStyle}
                    onChange={(event) => updateFormField('selectedAvatarStyle', event.target.value)}
                    className="min-h-[46px] rounded-2xl border border-white/10 bg-slate-950/85 px-4 text-sm font-semibold text-white outline-none transition focus:border-rv-gold/45"
                  >
                    {(identity.avatarStyleOptions || []).map((option) => (
                      <option key={option.slug} value={option.slug}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid gap-3">
                  <div>
                    <span className="text-sm font-bold text-white">Avatares disponibles</span>
                  </div>

                  <div className="grid gap-3 mobile:grid-cols-2">
                    {availableAvatarModels?.map((model) => (
                      <button
                        key={model.slug}
                        type="button"
                        onClick={() => setFormState((prev) => ({
                          ...prev, selectedAvatarModelSlug: model.slug, selectedProfileImageMode: 'avatar',
                        }))}
                        aria-pressed={selectedAvatarModelSlug === model.slug}
                        className={`rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold ${
                          selectedAvatarModelSlug === model.slug
                            ? 'border-cyan-300/50 bg-cyan-400/12'
                            : 'border-white/10 bg-black/20 hover:border-white/20'
                        }`}
                      >
                        <div className="mb-3 flex justify-center">
                          <IdentityPortrait
                            imageUrl={buildAvatarPreviewUrl({
                              identity,
                              userId,
                              avatarStyle: formState.selectedAvatarStyle,
                              avatarModelSlug: model.slug,
                              equipment: cosmetics.equipment,
                            })}
                            displayName={model.name}
                            equipment={cosmetics.equipment}
                            equippedItems={cosmetics.equippedItems}
                            size="sm"
                          />
                        </div>
                        <p className="text-sm font-black text-white">{model.name}</p>
                        <p className="mt-1 text-xs text-slate-300">{model.description}</p>
                        {model.unlockHint ? (
                          <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-200">
                            {model.unlockHint}
                          </p>
                        ) : null}
                      </button>
                    ))}
                  </div>
                  {blockedAvatarModels.length > 0 && (
                    <details className="rounded-xl border border-white/15 bg-slate-950/70 px-3">
                      <summary className="cursor-pointer rounded py-3 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-gold">
                        Avatares por desbloquear
                      </summary>
                      <ul className="space-y-2 pb-3">
                        {blockedAvatarModels.map((model) => (
                          <li key={model.slug} className="rounded-lg border border-white/10 p-3">
                            <p className="text-sm font-semibold text-white">{model.name}</p>
                            <p className="mt-1 text-xs text-slate-300">{model.unlockHint || 'Sigue subiendo de nivel para desbloquearlo.'}</p>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
              </div>
            )}

            {message && (
              <p role="status" className={message.tone === 'success' ? 'text-sm font-semibold text-emerald-200' : 'text-sm font-semibold text-amber-200'}>
                {message.text}
              </p>
            )}

            <div data-guide-id="student-profile-photo-actions" className="flex flex-col-reverse gap-3 border-t border-white/10 pt-4 mobile:flex-row mobile:justify-end">
              <Button
                variant="secondary"
                onClick={() => {
                  if (blobPreviewUrlRef.current) {
                    URL.revokeObjectURL(blobPreviewUrlRef.current);
                    blobPreviewUrlRef.current = '';
                  }
                  setFormState(buildInitialState(identity));
                  setProfilePhotoFile(null);
                  setRemoveProfilePhoto(false);
                  setMessage(null);
                }}
                disabled={savingIdentity || loading || !hasChanges}
              >
                Descartar cambios
              </Button>
              <Button onClick={handleSaveIdentity} disabled={!hasChanges || savingIdentity || loading}>
                {savingIdentity ? <FaSyncAlt className="mr-2 animate-spin" /> : <FaSave className="mr-2" />}
                Guardar cambios
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

StudentProfileIdentityCard.propTypes = {
  view: PropTypes.oneOf(['foto', 'avatar']),
  userId: PropTypes.string,
  gamification: PropTypes.shape({
    identity: PropTypes.shape({
      studentId: PropTypes.string,
      displayName: PropTypes.string,
      realName: PropTypes.string,
      nickname: PropTypes.string,
      selectedTitleSlug: PropTypes.string,
      avatarStyle: PropTypes.string,
      avatarModelSlug: PropTypes.string,
      profileImageMode: PropTypes.string,
      profilePhotoUrl: PropTypes.string,
      availableTitles: PropTypes.array,
      avatarStyleOptions: PropTypes.array,
      avatarModelsByStyle: PropTypes.object,
    }),
    cosmetics: PropTypes.shape({
      equipment: PropTypes.object,
      equippedItems: PropTypes.object,
    }),
  }),
  onIdentityUpdated: PropTypes.func,
  loading: PropTypes.bool,
};

export default StudentProfileIdentityCard;
