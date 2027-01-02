# Faz o papel da ECU numa porta serial, para o software oficial MasterInjection (ver README.md).
# Não grava nada em disco: a troca sai só no console.
param(
    [string]$Porta = 'COM31',
    [string]$Mapa = "$PSScriptRoot\..\..\frontend\src\live\simulator\demoMap.csv",
    [string]$RespostaD50 = '#D50;ME7.4.4',
    [int]$Minutos = 30
)
$ErrorActionPreference = 'Stop'

# Blocos que o software pede em "Ajustes Básicos" e que o mapa de demonstração não tem.
$blocos = @{
    '#X02' = '#X02;940;670;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2'
    '#X15' = '#X15;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0;0'
}
Get-Content -LiteralPath $Mapa | Where-Object { $_.StartsWith('#') } | ForEach-Object {
    $linha = $_.TrimEnd().TrimEnd(';')
    $blocos[$linha.Split(';')[0]] = $linha
}

$serial = New-Object System.IO.Ports.SerialPort $Porta, 115200
$serial.DtrEnable = $true
$serial.RtsEnable = $true
$serial.Open()

function Registrar($texto) { [Console]::WriteLine("$(Get-Date -f HH:mm:ss.fff) $texto") }

function Responder($texto, $fim) {
    $serial.Write($texto + $fim)
    Registrar ">> $texto"
}

try {
    Registrar "escutando em $Porta por $Minutos min ($($blocos.Count) blocos)"
    $recebido = ''
    $limite = (Get-Date).AddMinutes($Minutos)
    while ((Get-Date) -lt $limite) {
        if ($serial.BytesToRead -eq 0) { Start-Sleep -Milliseconds 10; continue }
        $recebido += $serial.ReadExisting()
        while (($i = $recebido.IndexOf("`n")) -ge 0) {
            $linha = $recebido.Substring(0, $i).TrimEnd("`r", ';')
            $recebido = $recebido.Substring($i + 1)
            if (-not $linha) { continue }
            Registrar "<< $linha"
            $nome = $linha.Split(';')[0]
            # O software só aplica um bloco lido se a linha terminar em ";\r\n".
            if ($linha -eq '#D50') { Responder $RespostaD50 "`n" }
            elseif ($linha -eq '#D04') { Responder $linha "`n" }
            elseif ($blocos.ContainsKey($linha)) { Responder $blocos[$linha] ";`r`n" }
            elseif ($linha.Contains(';') -and $blocos.ContainsKey($nome)) {
                $blocos[$nome] = $linha   # gravação: guarda e devolve o eco
                Responder $linha ";`r`n"
            }
        }
    }
}
finally {
    $serial.Close()
    Registrar 'fim'
}
