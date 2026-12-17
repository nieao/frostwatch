Set-Location $PSScriptRoot
$zig = "zig"
$exports='junk8','parade','deaths41','difficulty41','heroDeaths','squadUp','garrison40','cast38','cardCast','status38','swarm38','data','stats','overflow','build','start','tick','take','moveTo','toss','frame','rampart','rally','expressWave','shot','roundSeed','site','rail','defenseStart','level','defenseStep','repairGate','place37','padY','enemyData','defenseData','view' | ForEach-Object {"-Wl,--export=$_"}
& $zig c++ -target wasm32-freestanding -O3 '-Wl,-s' -nostdlib -fno-exceptions -fno-rtti '-Wl,--no-entry'  @exports core.cpp -o core.wasm
if($LASTEXITCODE){throw "compile failed"}
node bundle.cjs
if($LASTEXITCODE){throw "bundle failed"}

