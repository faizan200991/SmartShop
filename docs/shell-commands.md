# Commands for CMD, PowerShell and Unix

You need Git and Node.js 22 or newer. Node.js 24 is recommended.

The `npm` commands are the same in every shell. Three things differ: stopping on an error, PowerShell's script policy and setting a port.

## Set up and start

**CMD**

```bat
git clone https://github.com/faizan200991/SmartShop.git
cd SmartShop
npm ci
npm run dev
```

**PowerShell**

```powershell
git clone https://github.com/faizan200991/SmartShop.git
Set-Location SmartShop
npm ci
npm run dev
```

If PowerShell says that running scripts is disabled, use `npm.cmd` instead of `npm`, for example `npm.cmd ci`. You don't need to change the policy of your computer.

**Unix (Linux and macOS)**

```sh
git clone https://github.com/faizan200991/SmartShop.git
cd SmartShop
npm ci
npm run dev
```

Open <http://127.0.0.1:3000/login>. Press Ctrl+C in the terminal to stop the server.

## Check a change

Run the checks one at a time, in any shell:

```sh
npm run lint
npm test
npm run build
npm audit
git diff --check
```

To run lint, tests and build together and stop at the first failure:

| Shell | Command |
| --- | --- |
| CMD | `npm run lint && npm test && npm run build` |
| Windows PowerShell 5.1 | `npm run lint; if ($LASTEXITCODE -eq 0) { npm test }; if ($LASTEXITCODE -eq 0) { npm run build }` |
| PowerShell 7 | `npm run lint && npm test && npm run build` |
| Unix | `npm run lint && npm test && npm run build` |

## Other commands

| Task | Command, in any shell |
| --- | --- |
| Preview the production build (after `npm run build`) | `npm run preview` |
| Delete the `dist` folder | `npm run clean` |
| Use another port, for example 3001 | `npx vite --host 127.0.0.1 --port 3001` |

In PowerShell, `npx` may need to be `npx.cmd` for the same reason as `npm`.

Demo data belongs to one address. On another port you start with fresh data.

## What was tested

| Commands | CMD | PowerShell | Unix |
| --- | --- | --- | --- |
| `npm ci`, `npm run lint`, `npm test`, `npm run build` | Not tested | Not tested | Run by CI on Ubuntu with Node.js 24 |
| All other commands | Not tested | Not tested | Not tested |

If you try one, update this table with your system and Node.js version.
