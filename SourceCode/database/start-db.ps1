$pgCtl = "C:\Program Files\PostgreSQL\19\bin\pg_ctl.exe"
$data  = "C:\UmTechPgData"

& $pgCtl -D $data status *> $null
if ($LASTEXITCODE -eq 0) {
    Write-Host "PostgreSQL is already running."
} else {
    & $pgCtl -D $data -l "$data\pg.log" -w start
}
