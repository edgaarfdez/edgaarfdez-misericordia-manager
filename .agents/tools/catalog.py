# Categoría y agente de las 65 skills de terceros (no se modifica su SKILL.md) y ajustes de las propias.
C = {
 'rendimiento': {'astra': 'performance-optimization threejs-debug-profiler'},
 'animaciones': {'claude': 'godot-animation', 'astra': 'camera-systems'},
 'arquitectura': {'compartida': 'level-design', 'astra': 'game-loop threejs-gameplay-systems threejs-scene-setup'},
 'patrimonio': {'claude': 'threejs-3d-generator create-game-assets threejs-image-generator'},
 'npc': {'astra': 'ai-behavior-trees-utility-ai game-ai dialogue-systems'},
 'fisicas': {'astra': 'physics-tuning godot-physics'},
 'cartografia': {'claude': 'cartography crs-and-measurements geoprocessing-checklist gis-data map-export-qa open-imagery-finder open-map-data pyqgis-qgis4 qgis spatial-analysis spatial-sql'},
 'iluminacion': {'claude': 'godot-shaders shader-programming threejs-materials-lighting threejs-aaa-graphics-builder threejs-aaa-vfx-builder game-visuals godot-3d-essentials'},
 'calidad': {'compartida': 'playwright playwright-interactive web-game-playtest threejs-qa-release screenshot security-best-practices godot-gdscript-headless-testing'},
 'integracion': {'compartida': 'gh-address-comments gh-fix-ci define-goal game-docs threejs-gltf-loading', 'astra': 'godot-export save-systems threejs-game-director jupyter-notebook'},
 'interfaz': {'astra': 'ui-ux-pro-max game-ui-ux game-feel input-systems godot-ui-control threejs-game-ui-designer godot-gdscript godot-nodes-scenes godot-resources godot-signals-groups'},
 'audio': {'compartida': 'audio-design godot-audio speech transcribe threejs-audio-generator'},
}
# Categorías solicitadas para las propias (sustituye la de su frontmatter en el índice)
O = {'mm-weather-daynight': 'iluminacion', 'mm-asset-streaming': 'rendimiento', 'mm-interior-streaming': 'rendimiento',
     'mm-life-simulation': 'vida', 'mm-social-interactions': 'vida', 'mm-cofradia-economy': 'vida', 'mm-procession-simulation': 'vida',
     'mm-third-person-controller': 'animaciones', 'mm-third-person-camera': 'animaciones', 'mm-crowd-rendering': 'npc'}
