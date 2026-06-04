# Changelog

All notable changes to the 3D Math Integration Visualizer project will be documented in this file.

## [2026-06-04] - Visualizer Keyboard Shortcuts & UI Standardisation

### Added
- **Dynamic Keyboard Shortcuts**: Implemented keydown handlers globally with input focus checks. Default keys: X/Y/Z (Axes), G/J/K (XY/XZ/YZ Grid Planes), C/M (Cut/Meridian Edges), S/W/P (Solid/Wireframe/Particles rendering), L (lock view), 1-4 (Iso/Front/Side/Top view presets), U/I/O (r/phi/theta limit guides), V (comparison panel), N (axis legend), E (bottom-left stacked buttons), and B (Sidebar collapse).
- **Custom Keyboard Assignments Modal**: Created a glassmorphic configuration modal allowing users to custom-bind any keyboard keys to shortcuts, persisting assignments in `localStorage`.
- **Shortcuts Guide HUD Overlay**: Added a premium guide box showing dynamic key assignments, toggled via a new Keyboard icon button inside the bottom instructions guide overlay.
- **Photoshop Style Zoom**: Mapped `+` / `-` keys directly to viewport zoom, and intercepted browser `Ctrl +` / `Ctrl -` actions to smoothly zoom the 3D canvas viewport in `0.1` increments.
- **Standardised Sidebar Card Titles**: Renamed card headers to standard Vietnamese academic titles: `Công thức & Tích phân`, `Giới hạn miền quét`, `Tính toán & Kết quả`, `Tích phân Dirichlet`, and `Lịch sử cấu hình`.

## [2026-06-04] - Visualizer Enhancements & Interface Polish

### Added
- **Full Sphere Grid Coverage**: Added custom meridian and parallel grid line generation to ensure continuous grid lines across both northern and southern hemispheres, connecting smoothly to both poles.
- **Independent Visual Toggles**: Converted "Viền mặt cắt" (Cut Edges) and "Viền kinh tuyến" (Meridian Grid) to independent buttons, enabling users to toggle them separately or display both simultaneously.
- **Cut Face Grid Lines (Xương Quạt)**: Added comprehensive grid lines (radial fan lines and concentric arcs) to the flat cut faces and caps of spherical and cylindrical coordinate meshes.
- **Dynamic Grid Colors**: Separated color configuration for **Viền Mặt Cắt** and **Lưới Kinh Vĩ Tuyến** in the custom colors modal.
- **Smart Color Inheritance**: Configured grid and cut lines to use `'inherit'` by default, dynamically adapting their color to match the selected coordinate system (Polar, Cylindrical, Spherical, Dirichlet).
- **Dual Cache Storage (Cookies & LocalStorage)**: Added document cookie backup caching for colors to prevent UI resets on reload, especially in iframe/restricted browser environments.
- **Coding Conventions Documentation**: Added `CODING_CONVENTIONS.md` defining standardized naming (camelCase, PascalCase, UpperCase), code formatting, single-responsibility functions, and DRY principles for the project.
- **Overlay Z-Index Elevation**: Increased the `z-index` of UI overlays (`view-presets-overlay`, `legend-overlay`, and `comparison-overlay`) to `110` to ensure they always render on top of 3D canvas HTML labels.

### Fixed
- **Low-Resolution Shell Boundaries**: Replaced Drei `<Edges>` face normal angle threshold rendering with custom boundary lines for cylindrical/spherical outer shells, resolving the bug where low-resolution divisions drew sharp longitude lines on smooth outer shells when "Viền kinh tuyến" was disabled.
- **Three.js 'inherit' Color Warnings**: Added checks to prevent `'inherit'` string values from being passed to `THREE.Color`, resolving deprecation/error console warnings.
- **ESLint React Hooks Warnings**: Resolved missing hook dependency warnings by adding parameters (`rMin`, `rMax`, `phiMin`, `phiMax`, etc.) to geometry `useMemo` dependency arrays inside `Visualizer3D.jsx`.
