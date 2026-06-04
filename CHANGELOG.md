# Changelog

All notable changes to the 3D Math Integration Visualizer project will be documented in this file.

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
