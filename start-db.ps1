# Starts the local UmTech PostgreSQL 19 server (data folder C:\UmTechPgData, port 5432).
# Runs in the background; closing this window does not stop it.
# Stop:   & "C:\Program Files\PostgreSQL\19\bin\pg_ctl.exe" -D C:\UmTechPgData stop
$pgCtl = "C:\Program Files\PostgreSQL\19\bin\pg_ctl.exe"
$data  = "C:\UmTechPgData"

& $pgCtl -D $data status *> $null
if ($LASTEXITCODE -eq 0) {
    Write-Host "PostgreSQL is already running."
} else {
    & $pgCtl -D $data -l "$data\pg.log" -w start
}
