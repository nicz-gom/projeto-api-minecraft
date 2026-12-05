# Testa a API do Painel de Status de Servidores Minecraft e mostra o resultado de cada caso.
# Precisa da API rodando ("docker compose up") e de internet.
#
# Uso, na pasta do projeto:
#   powershell -ExecutionPolicy Bypass -File guia-professor\testar-api.ps1

param([string]$BaseUrl = 'http://localhost:3000')

$ErrorActionPreference = 'Stop'
$script:falhas = 0

# Faz um GET e devolve o status HTTP e o JSON, inclusive quando a API responde com erro (400, 502).
function Get-Resposta([string]$Caminho) {
    try {
        $r = Invoke-WebRequest -Uri "$BaseUrl$Caminho" -UseBasicParsing
        return @{ Status = [int]$r.StatusCode; Corpo = ($r.Content | ConvertFrom-Json) }
    } catch {
        if (-not $_.Exception.Response) { throw }
        return @{ Status = [int]$_.Exception.Response.StatusCode; Corpo = ($_.ErrorDetails.Message | ConvertFrom-Json) }
    }
}

function Resumir($Corpo) {
    if ($Corpo.erro) { return "erro: $($Corpo.erro)" }
    if ($null -ne $Corpo.status) { return "status: $($Corpo.status)" }
    if (-not $Corpo.online) { return 'Offline' }
    $texto = "Online | versao $($Corpo.versao) | $($Corpo.jogadores.online) / $($Corpo.jogadores.max) jogadores"
    if ($Corpo.doCache) { $texto += ' | do cache' }
    return $texto
}

function Test-Caso([string]$Descricao, [string]$Caminho, [int]$StatusEsperado, [scriptblock]$Conferir) {
    $r = Get-Resposta $Caminho
    $passou = ($r.Status -eq $StatusEsperado) -and (& $Conferir $r.Corpo)

    if ($passou) { Write-Host '  [OK]   ' -ForegroundColor Green -NoNewline }
    else { Write-Host '  [FALHOU]' -ForegroundColor Red -NoNewline; $script:falhas++ }

    Write-Host " $Descricao"
    Write-Host "          GET $Caminho -> $($r.Status) | $(Resumir $r.Corpo)" -ForegroundColor DarkGray
}

try {
    Invoke-WebRequest -Uri "$BaseUrl/api/health" -UseBasicParsing | Out-Null
} catch {
    Write-Host "A API nao respondeu em $BaseUrl. Rode 'docker compose up' antes." -ForegroundColor Red
    exit 1
}

Write-Host "`nTestando a API em $BaseUrl`n"

Test-Caso 'Health check' '/api/health' 200 { param($c) $c.status -eq 'ok' }
Test-Caso 'Servidor online' '/api/servidores/hypixel.net' 200 { param($c) $c.online -and $c.versao -and $c.jogadores }
Test-Caso 'Mesma consulta de novo vem do cache (Redis)' '/api/servidores/hypixel.net' 200 { param($c) $c.doCache }
Test-Caso 'Outro servidor online' '/api/servidores/play.cubecraft.net' 200 { param($c) $c.online }
Test-Caso 'Endereco com porta' '/api/servidores/mc.hypixel.net:25565' 200 { param($c) $c.online }
Test-Caso 'Servidor offline: 200 com campos nulos' '/api/servidores/servidor-que-nao-existe.exemplo.com' 200 {
    param($c) (-not $c.online) -and ($null -eq $c.versao) -and ($null -eq $c.jogadores) -and ($null -eq $c.motd)
}
Test-Caso 'Endereco invalido: 400' '/api/servidores/servidor%20inv%C3%A1lido!' 400 { param($c) $c.erro }
Test-Caso 'Porta fora do intervalo: 400' '/api/servidores/play.exemplo.com:99999' 400 { param($c) $c.erro }

Write-Host ''
if ($script:falhas -eq 0) {
    Write-Host 'Todos os casos passaram.' -ForegroundColor Green
} else {
    Write-Host "$($script:falhas) caso(s) falharam." -ForegroundColor Red
    Write-Host 'Os servidores online sao reais: se um deles estiver fora do ar agora, o caso dele falha.' -ForegroundColor Yellow
    exit 1
}
