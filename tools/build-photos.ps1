# Bouquet - fotograf listesi uretici
# characters/ icindeki her resim bir profil fotografi (alt klasor yok).
# Adi karakter id'si olan dosya (elif.jpg) o karaktere gider; digerleri
# sirayla fotografi olmayan karakterlere dagitilir (js/app.js).
# Listeyi js/data/photos.js icine yazar ve sw.js surumunu bir artirir.
# (Windows PowerShell 5.1 uyumu icin bu dosyada sadece ASCII karakter var.)

$root = Split-Path -Parent $PSScriptRoot
$charDir = Join-Path $root 'characters'
$out = Join-Path $root 'js\data\photos.js'
$sw = Join-Path $root 'sw.js'
$utf8 = New-Object System.Text.UTF8Encoding $false

$files = @()
if (Test-Path $charDir) {
  $files = Get-ChildItem $charDir -File | Where-Object { $_.Extension -match '^\.(jpe?g|png|webp|gif)$' } | Sort-Object Name | ForEach-Object { $_.Name }
}
$items = $files | ForEach-Object { '  "' + ($_ -replace '"', '\"') + '"' }
$js = "/* Otomatik uretildi: tools/build-photos.ps1 (elle duzenleme) */`nwindow.PHOTOS = [`n" + ($items -join ",`n") + "`n];`n"
[System.IO.File]::WriteAllText($out, $js, $utf8)

$swText = [System.IO.File]::ReadAllText($sw)
$m = [regex]::Match($swText, "bouquet-v(\d+)")
if ($m.Success) {
  $next = [int]$m.Groups[1].Value + 1
  $swText = $swText.Replace($m.Value, "bouquet-v$next")
  [System.IO.File]::WriteAllText($sw, $swText, $utf8)
  Write-Output "sw.js -> bouquet-v$next"
}
Write-Output "$(@($files).Count) fotograf -> js/data/photos.js"
