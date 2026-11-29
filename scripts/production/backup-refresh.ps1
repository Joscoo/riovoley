param([switch]$CheckInputs)
$ErrorActionPreference = 'Stop'
$backupRefreshRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$databaseSecret = $null; $recoverySecret = $null; $payload = $null; $values = $null

function Invoke-BackupRefresh([string]$mode, [string]$privateInput) {
  $start = New-Object Diagnostics.ProcessStartInfo
  $start.FileName = (Get-Command node -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
  $start.Arguments = '"{0}" {1}' -f (Join-Path $PSScriptRoot 'backup-refresh.cjs'), $mode
  $start.WorkingDirectory = $backupRefreshRoot
  $start.UseShellExecute = $false; $start.CreateNoWindow = $true
  $start.RedirectStandardInput = $true; $start.RedirectStandardOutput = $true; $start.RedirectStandardError = $true
  # Whitelist the child environment. Current credentials travel only through its private stdin.
  $start.EnvironmentVariables.Clear()
  foreach ($name in @('PATH','Path','SystemRoot','WINDIR','TEMP','TMP','USERPROFILE','APPDATA','LOCALAPPDATA','HOME')) {
    $value = [Environment]::GetEnvironmentVariable($name,'Process')
    if ($null -ne $value) { $start.EnvironmentVariables[$name] = $value }
  }
  $process = New-Object Diagnostics.Process
  $process.StartInfo = $start
  try {
    if (-not $process.Start()) { throw 'No fue posible iniciar el asistente local.' }
    $outTask = $process.StandardOutput.ReadToEndAsync(); $errTask = $process.StandardError.ReadToEndAsync()
    try { if ($null -ne $privateInput) { $process.StandardInput.Write($privateInput) } }
    finally { $process.StandardInput.Close() }
    $process.WaitForExit()
    $outputText = $outTask.GetAwaiter().GetResult(); $errorText = $errTask.GetAwaiter().GetResult()
    if ($process.ExitCode -ne 0) {
      $stage = 'BACKUP_REFRESH_FAILED'
      try { $candidate = ($errorText | ConvertFrom-Json).stage; if ($candidate -cmatch '^[A-Z_]+$') { $stage = $candidate } } catch {}
      throw ('El respaldo no termino. Etapa: {0}. No se publicaron diagnosticos nativos.' -f $stage)
    }
    $result = $outputText | ConvertFrom-Json
    if ($result.status -notin @('LOCAL_INPUT_FILES_VERIFIED','ENCRYPTED_LOGICAL_ARCHIVE_VERIFIED')) { throw 'Resultado local no reconocido.' }
    Write-Output $outputText.Trim()
  }
  finally { $process.Dispose() }
}

function Convert-CurrentSecret([Security.SecureString]$secret) {
  $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
}

try {
  Invoke-BackupRefresh '--check-inputs' $null
  if (-not $CheckInputs) {
    Write-Host 'Renovacion PostgreSQL: reutiliza la identidad protegida del respaldo existente.'
    Write-Host 'Introduce solamente los valores ACTUALES en esta consola local privada.'
    $databaseSecret = Read-Host 'Contrasena ACTUAL de PostgreSQL' -AsSecureString
    $recoverySecret = Read-Host 'Frase ACTUAL de recuperacion del respaldo existente' -AsSecureString
    $values = @{ password = (Convert-CurrentSecret $databaseSecret); passphrase = (Convert-CurrentSecret $recoverySecret) }
    $payload = $values | ConvertTo-Json -Compress
    Invoke-BackupRefresh '--create' $payload
    Write-Host 'Archivo cifrado comprobado. Siguen pendientes el respaldo Storage y la restauracion aislada.'
  }
}
finally {
  if ($null -ne $values) { $values.Clear() }; $values = $null; $payload = $null
  foreach ($secret in @($databaseSecret,$recoverySecret)) { if ($null -ne $secret) { $secret.Dispose() } }
}
