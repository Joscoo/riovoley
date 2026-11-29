"""Verify private APK assets and native JUnit reports; publish only hashes/counts."""
from pathlib import Path
import datetime
import hashlib
import json
import xml.etree.ElementTree as ET
import zipfile

root = Path(__file__).resolve().parents[3]
context = json.loads((root / '.e2e-local/daily-compat/current.json').read_text())
out = Path(context['evidence'])
assert out.is_relative_to(root / 'docs/tesis/evidencias/verificacion-tecnica')
assert not (out / 'MANIFIESTO_SHA256.json').exists()
native = json.loads((root / '.e2e-local/native-local-current.json').read_text())
project, apk = Path(native['project']), Path(native['apk'])
receipts = [json.loads(file.read_text()) for file in (out / 'android').glob('apk-local-compilado*.json')]
receipt = sorted(receipts, key=lambda item: item['completedAt'])[-1]
assert apk.is_relative_to(root / '.e2e-local/native-local')
assert hashlib.sha256(apk.read_bytes()).hexdigest() == receipt['sha256']
config = json.loads((project / 'capacitor.config.json').read_text())
web = project / config['webDir']
assert web.is_relative_to(project)
checks = []
with zipfile.ZipFile(apk) as archive:
    for file in sorted(web.rglob('*')):
        if not file.is_file():
            continue
        relative = file.relative_to(web).as_posix()
        data = archive.read('assets/public/' + relative)
        checks.append({'file': relative, 'sha256': hashlib.sha256(data).hexdigest(),
                       'matches': hashlib.sha256(file.read_bytes()).digest() == hashlib.sha256(data).digest()})
assert checks and all(item['matches'] for item in checks)
results = []
for file in sorted((project / 'android/app/build/test-results/testDebugUnitTest').glob('TEST-*.xml')):
    suite = ET.parse(file).getroot()
    results.append({'suite': suite.attrib['name'], 'tests': int(suite.attrib['tests']),
                    'failures': int(suite.attrib['failures']), 'errors': int(suite.attrib['errors']),
                    'skipped': int(suite.attrib['skipped'])})
result = {'at': datetime.datetime.now(datetime.timezone.utc).isoformat(), 'apkHashVerified': True,
          'apkSha256': receipt['sha256'], 'webAssetsCompared': len(checks), 'webAssets': checks,
          'nativeJUnit': results, 'nativeJUnitScope': 'Template unit test; not business-module validation',
          'installed': False, 'distributed': False, 'productionChanged': False}
file = out / ('android/integridad-apk-actual-' + datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M%S') + '.json')
with file.open('x', encoding='utf-8') as stream:
    json.dump(result, stream, ensure_ascii=False, indent=2)
    stream.write('\n')
print(json.dumps({'apkHashVerified': True, 'webAssetsCompared': len(checks), 'nativeJUnit': results}))
