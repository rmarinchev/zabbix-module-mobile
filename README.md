# zabbix-module-mobile

A Zabbix frontend module that makes the web interface usable on a phone. On screens up to 768 px wide:

- **Dashboards** stack their widgets in one full-width column.
- **Tables and lists** (Problems, Hosts, Latest data, Data collection lists, widget tables, tables inside forms) show one card per row, with a "column: value" line per cell.
- **Forms** (filters, settings pages, edit popups) put labels above fields; inputs, pickers, radio and checkbox groups, and tab bars fit the screen.
- **Popups** (e.g. Update problem, host / item / trigger edit) take the full width. Host interfaces and item preprocessing steps become cards.
- **Sidebar** is hidden behind the menu button in the header, so pages get the full width. Your saved desktop sidebar mode is not changed.
- **Installable app**: Chrome on Android can install Zabbix as an app that opens without the browser bar.

Desktop layout is not changed. The module is CSS plus a small script; it adds no PHP, actions or database changes.

## Screenshots

Zabbix 8.0.1 at 412 px wide (a typical Android phone), demo data.

| Without the module | Dashboard | Menu |
| --- | --- | --- |
| <img src="docs/screenshots/before-dashboard.png" width="260" alt="Dashboard without the module"> | <img src="docs/screenshots/dashboard.png" width="260" alt="Dashboard"> | <img src="docs/screenshots/menu.png" width="260" alt="Menu opened"> |

| Problems | Hosts | Latest data | Host edit popup |
| --- | --- | --- | --- |
| <img src="docs/screenshots/problems.png" width="200" alt="Problems"> | <img src="docs/screenshots/hosts.png" width="200" alt="Hosts"> | <img src="docs/screenshots/latest-data.png" width="200" alt="Latest data"> | <img src="docs/screenshots/host-edit.png" width="200" alt="Host edit popup"> |

## Requirements

- Zabbix 8.0 frontend (tested on 8.0.0 packages and the 8.0.1 official Docker images). Older versions use different list markup and are not supported.
- For the installable app: the frontend served over HTTPS.

## Install

Copy the module into the frontend's `modules` directory. On Debian / Ubuntu packages that is `/usr/share/zabbix/ui/modules`:

```sh
cd /usr/share/zabbix/ui/modules
sudo git clone https://github.com/rmarinchev/zabbix-module-mobile.git
```

With the official Docker images (`zabbix/zabbix-web-*`), the modules directory is `/usr/share/zabbix/modules`. Clone the repo on the Docker host and mount it:

```yaml
services:
  zabbix-web:
    volumes:
      - ./zabbix-module-mobile:/usr/share/zabbix/modules/zabbix-module-mobile:ro
```

Then in Zabbix: **Administration > General > Modules > Scan directory**, and enable **Mobile layout**.

To update: `sudo git -C /usr/share/zabbix/ui/modules/zabbix-module-mobile pull`, then reload the page.

The module lives outside the files owned by the Zabbix package, so package upgrades keep it, and the enabled state is stored in the database.

## Install as an app (Android)

1. Open Zabbix in Chrome on the phone and sign in.
2. Chrome menu > **Install app**.

The app opens the default dashboard without the browser bar and shares Chrome's sign-in. If you made a home screen shortcut before enabling the module, remove it and install again.

To open a specific dashboard, change `start_url` in `assets/app.json`, e.g. `../../../zabbix.php?action=dashboard.view&dashboardid=1`. To use your own icon, replace the PNGs in `assets/img` (192 and 512 px, plus a 512 px "maskable" one with the logo inside the central 80%). Installed apps pick up manifest changes when Chrome next refreshes them, or after reinstalling.

## How it works

- `assets/css/mobile.css`: all layout rules, inside `@media (max-width: 768px)`.
- `assets/js/mobile.js`: copies each column header onto its row cells (`data-label`) whenever the page or a widget updates, so the cards can show labels; adds the `<link rel="manifest">` for the app; on phones, switches the sidebar to hidden mode for the current page without saving it to the user profile.
- `assets/app.json`: web app manifest. Paths are relative, so Zabbix can be served from the site root or a sub-path.

## Limitations

- On phones the table header row is hidden, so column sorting and "select all" are desktop-only.
- Screens not yet checked on a phone: user and user group edit, host IPMI / Encryption tabs, email media type, dashboard widget edit, LLD rules, web scenarios, graph edit, maintenance, proxy, service, SLA, connector, scheduled report, image and icon map edit. They use the same form rules but may need tweaks; issues and pull requests are welcome.
- The rules depend on Zabbix's CSS class names. After a major Zabbix upgrade, check the phone layout.

## License

[MIT](LICENSE). Zabbix is a trademark of Zabbix SIA; this project is not affiliated with Zabbix SIA.
