# IPE PROJECT 로컬 네트워크(LAN / Wi-Fi) 접속 가이드

이 문서는 **IPE PROJECT** Vite 개발 서버(`5173` 포트)를 같은 Wi-Fi 또는 유선 LAN에 연결된 다른 데스크톱, 태블릿, 스마트폰에서 안전하게 접속할 수 있도록 안내합니다.

> **보안 원칙**: 개발 서버는 **개인 네트워크(Private)** 에서만 허용하고, **공용 네트워크(Public)** 에는 노출하지 않도록 설정합니다.

---

## 1. 메인 컴퓨터에서 실행하는 방법

1. PowerShell 5.1을 열고 프로젝트 루트 폴더로 이동합니다.
   ```powershell
   Set-Location "C:\Users\Administrator\Desktop\IPE-PROJECT"
   ```
2. Node.js 경로가 현재 세션에 없다면 PATH에 추가합니다.
   ```powershell
   $env:PATH = "C:\Program Files\nodejs;" + $env:PATH
   ```
3. LAN 접속용 개발 서버 스크립트를 실행합니다. (`vite.config.ts`에도 `host: '0.0.0.0'`, `port: 5173` 설정이 적용되어 있습니다.)
   ```powershell
   npm.cmd run dev:lan
   ```
4. 터미널에 아래와 같이 `Local` 및 `Network` 주소가 출력되면 서버가 정상 실행된 것입니다.
   ```text
   ➜  Local:   http://localhost:5173/
   ➜  Network: http://192.168.x.x:5173/
   ```

---

## 2. `ipconfig`로 IPv4 주소 확인하는 방법

메인 컴퓨터의 로컬 IP 주소를 확인하려면 PowerShell 또는 명령 프롬프트에서 `ipconfig`를 실행합니다.

```powershell
ipconfig
```

출력 결과에서 현재 연결된 어댑터(예: `무선 LAN 어댑터 Wi-Fi` 또는 `이더넷 어댑터`) 아래의 **IPv4 주소**를 찾습니다.

```text
무선 LAN 어댑터 Wi-Fi:
   IPv4 주소 . . . . . . . . . : 192.168.x.x
   서브넷 마스크 . . . . . . . : 255.255.255.0
   기본 게이트웨이 . . . . . . : 192.168.x.1
```

> IPv4 주소만 빠르게 필터링하려면 다음 명령을 실행할 수 있습니다.
> ```powershell
> ipconfig | Select-String "IPv4"
> ```

---

## 3. 다른 컴퓨터·태블릿·모바일에서 접속하는 방법

1. 접속하려는 기기가 메인 컴퓨터와 **동일한 Wi-Fi / 공유기(로컬 네트워크)** 에 연결되어 있는지 확인합니다.
2. Chrome, Edge, Safari 등 웹 브라우저 주소창에 확인한 IPv4 주소와 포트 `5173`을 입력합니다.
   ```text
   http://<메인컴퓨터_IPv4주소>:5173
   예) http://192.168.1.196:5173
   ```
3. 반응형 UI가 적용되어 있어 PC(사이드바 대시보드), 태블릿, 모바일(상단 햄버거 메뉴 및 환자용 큰 버튼 UI)에서 모두 정상적으로 표시됩니다.

---

## 4. Windows 방화벽 포트 5173 허용 방법 (개인 네트워크 전용)

같은 LAN의 다른 기기에서 접속할 때 Windows 방화벽이 `5173` 포트를 차단할 수 있습니다. **공용 네트워크 노출을 방지하기 위해 반드시 `개인(Private)` 프로필에만 허용 규칙을 추가하세요.**

### 방법 A: PowerShell(관리자 권한)으로 개인 네트워크만 허용

1. 시작 메뉴에서 **Windows PowerShell**을 우클릭 → **관리자 권한으로 실행**합니다.
2. 현재 네트워크 프로필이 `Private`인지 확인합니다. (만약 `Public`이라면 Windows 설정 > 네트워크 및 인터넷 > Wi-Fi/이더넷 속성에서 네트워크 프로필 유형을 **개인(Private)** 으로 변경하세요.)
   ```powershell
   Get-NetConnectionProfile
   ```
3. `Private` 프로필에만 TCP `5173` 인바운드 허용 규칙을 추가합니다. (`Public` 및 `Domain`에는 허용하지 않음)
   ```powershell
   New-NetFirewallRule `
     -DisplayName "IPE PROJECT Vite Dev (Private Only)" `
     -Direction Inbound `
     -Protocol TCP `
     -LocalPort 5173 `
     -Action Allow `
     -Profile Private
   ```
4. 규칙이 정상 등록되었는지 확인합니다.
   ```powershell
   Get-NetFirewallRule -DisplayName "IPE PROJECT Vite Dev (Private Only)" | Format-Table DisplayName, Enabled, Profile, Direction, Action
   ```

> 공용 Wi-Fi(카페, 공항 등)에 연결했을 때는 `Public` 프로필이 적용되므로 위 규칙이 작동하지 않아 외부 노출이 차단됩니다. 시연 종료 후 규칙을 제거하려면 아래 명령을 실행하세요.
> ```powershell
> Remove-NetFirewallRule -DisplayName "IPE PROJECT Vite Dev (Private Only)"
> ```

### 방법 B: Windows Defender 방화벽 GUI 사용

1. `Win + R` → `wf.msc` 입력 후 실행 (**고급 보안이 포함된 Windows Defender 방화벽**)
2. 왼쪽 **인바운드 규칙** → 오른쪽 **새 규칙...** 클릭
3. **포트** 선택 → **TCP**, 특정 로컬 포트에 `5173` 입력
4. **연결 허용** 선택
5. **프로필** 단계에서 **개인(Private)** 만 체크하고, **도메인** 및 **공용(Public)** 체크 해제
6. 이름에 `IPE PROJECT Vite Dev (Private Only)` 입력 후 완료

---

## 5. 접속 오류 해결 방법

| 증상 | 원인 | 해결 방법 |
| :--- | :--- | :--- |
| 다른 기기에서 연결 시간 초과(`ERR_CONNECTION_TIMED_OUT`) | Windows 방화벽 차단 또는 네트워크 프로필이 `Public` | 현재 네트워크를 **개인(Private)** 으로 변경 후 4단계 방화벽 규칙 적용 |
| `http://localhost:5173`만 되고 `Network` 주소 접속 불가 | 서버가 `127.0.0.1`에만 바인딩됨 | `npm.cmd run dev:lan` 실행 여부 및 `vite.config.ts`의 `host: '0.0.0.0'` 확인 |
| 같은 Wi-Fi인데도 접속이 안 됨 | 공유기 **AP 격리(Client Isolation)** 또는 게스트 Wi-Fi 사용 | 게스트 네트워크 해제, 일반 내부 Wi-Fi 연결, 사내 VPN 일시 해제 |
| `Port 5173 is already in use` 오류 | 이전 Vite 프로세스가 아직 실행 중 | `netstat -ano \| findstr :5173`으로 PID 확인 후 종료하고 재실행 |
| 음성 입력/카메라가 타 기기 HTTP에서 제한됨 | 브라우저 보안 정책(일부 브라우저는 `localhost` 또는 `HTTPS`에서만 마이크/카메라 허용) | 파일 업로드는 HTTP에서도 정상 작동하며, 마이크/카메라 실시간 기능은 메인 PC(`localhost`) 또는 HTTPS 환경에서 테스트 |

---

## 6. 서버 종료 방법

1. **실행 중인 PowerShell 창에서 종료 (권장)**
   - 터미널 창에서 `Ctrl + C` 를 누르고 종료 확인이 뜨면 `Y` 후 `Enter`를 누릅니다.
2. **백그라운드 프로세스 강제 종료 (포트 5173 점유 확인 후 종료)**
   ```powershell
   netstat -ano | findstr :5173
   # 출력된 마지막 열의 PID(예: 12345)를 확인한 뒤 종료
   Stop-Process -Id 12345 -Force
   ```
