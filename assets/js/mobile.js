// Copy each table / datatable column header onto its body cells (data-label) for the phone card layout in mobile.css.
// Also adds the web app manifest link.
(() => {
	// Web app manifest (assets/app.json): lets Chrome on Android install Zabbix as a standalone app.
	const manifest = document.createElement('link');
	manifest.rel = 'manifest';
	manifest.href = new URL('../app.json', document.currentScript.src).href;
	document.head.append(manifest);

	const VISIBLE = 'a, button, img, svg, canvas, .icon, [class*="zi-"], input:not([type="hidden"]), textarea, select, z-select, z-textarea-flexible';

	const label = (table) => {
		const heads = [];

		for (const th of table.querySelectorAll(':scope > thead > tr:last-child > th')) {
			for (let i = 0; i < th.colSpan; i++) {
				heads.push(th.textContent.trim());
			}
		}

		if (heads.length == 0) {
			return;
		}

		for (const tr of table.querySelectorAll(':scope > tbody > tr')) {
			let i = 0;

			for (const td of tr.children) {
				// A row that is one wide cell (e.g. "Add") gets no label.
				td.dataset.label = tr.children.length == 1 && td.colSpan > 1 ? '' : heads[i] ?? '';
				td.toggleAttribute('data-empty', td.textContent.trim() === '' && td.querySelector(VISIBLE) === null);
				i += td.colSpan;
			}
		}
	};

	// Zabbix 8 list pages: div grid, header cell N labels row cell N.
	const labelDatatable = (datatable) => {
		const heads = [...datatable.querySelectorAll(':scope > .datatable-header > *')].map(th => th.textContent.trim());

		for (const row of datatable.querySelectorAll(':scope > .datatable-body > .datatable-row')) {
			[...row.children].forEach((cell, i) => {
				cell.dataset.label = heads[i] ?? '';
				cell.toggleAttribute('data-empty', cell.textContent.trim() === '' && cell.querySelector(VISIBLE) === null);
			});
		}
	};

	// Host interfaces (host edit): header cell .interface-cell-X labels every row cell .interface-cell-X.
	const labelInterfaces = (interfaces) => {
		for (const head of interfaces.querySelectorAll('.interface-row-header > .interface-cell')) {
			const type = [...head.classList].find(c => c.startsWith('interface-cell-') && c !== 'interface-cell-header');

			if (type !== undefined) {
				for (const cell of interfaces.querySelectorAll(`.interface-row:not(.interface-row-header) > .${type}`)) {
					cell.dataset.label = head.textContent.trim();
				}
			}
		}
	};

	let queued = false;

	const run = () => {
		queued = false;
		document.querySelectorAll('table.list-table, .overlay-dialogue.modal table, ul.table-forms table, .form-grid table').forEach(label);
		document.querySelectorAll('.datatable').forEach(labelDatatable);
		document.querySelectorAll('.interfaces').forEach(labelInterfaces);
	};

	const start = () => {
		new MutationObserver(() => {
			if (!queued) {
				queued = true;
				requestAnimationFrame(run);
			}
		}).observe(document.body, {childList: true, subtree: true});

		run();
	};

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start);
	}
	else {
		start();
	}

	// Phones: switch the sidebar to "hidden" (menu button in the header) for this page only.
	// The profile update is blocked, so the user's saved desktop sidebar mode stays.
	window.addEventListener('load', () => {
		const sidebar = document.querySelector('.sidebar');
		const hide = sidebar?.querySelector('.js-sidebar-mode.button-hide');

		if (!matchMedia('(max-width: 768px)').matches || !hide || sidebar.classList.contains('is-hidden')) {
			return;
		}

		sidebar.addEventListener('viewmodechange', (e) => e.stopImmediatePropagation(), {capture: true, once: true});
		hide.click();
		window.dispatchEvent(new Event('resize'));
	});
})();
