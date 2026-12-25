# Limpieza del 25 de diciembre de 2026

Retirados del árbol de main: maestros Blender troceados 0111 a 0270, capturas antiguas, HTML y comparativas de versiones antiguas, entrega-0290 (salvo su maestro Blender), imágenes y modelos de audit/ sin uso y workflows de ramas antiguas. Se conservan blender-0280/, originales/ y los .blend y .glb de la raíz.

El historial no se ha reescrito. Para recuperar un archivo:

    git checkout 3af4bfeb02a5b055d00996ac8804050c0c5038ec -- RUTA

Los scripts antiguos y algunos documentos todavía citan archivos retirados.

## Ramas borradas (sus commits siguen en main)

- capilla-0110 a0d870823e300477759bf6d31de7c7bf55f15b67
- capilla-0111 6782c5869cc4763e4fb9b69788c8a86328650169
- centro-d6-e6-0150 a047e7bff1395f0cb16f9fc96f009246f336fa0d
- centro-f5-g5-0170 1fdf5b549382f80a9c8332d55a25f08f07a96d81
- centro-f6-0160 3f39597c5c19cae505984310d1607f6b8b8837ee
- centro-f7-g7-0180 00406ccc443747d4bd889bb4a526fea61b98b3be
- centro-f8-g8-0190 00406ccc443747d4bd889bb4a526fea61b98b3be
- claude/assets-capilla e12cdc6e380910c23d2d39637bdb881a2aea05a8
- claude/assets-nueva-generacion 3cea4fbd227de8d3643d1eb1c290eba03c8e2a1e
- claude/assets-trono-ecce-homo 390afdfe365397aaf99cc514d102425eef21491c
- claude/assets/animaciones-humanas c517291d58b66e85d5a67f50ff728f6195f3ccaf
- claude/assets/clemencia-excelencia 9e3bb3b76e7da7c212d1cafb8f3d652b3940f666
- claude/assets/corona-clemencia 219a6ef8dd2d47878901dfd6d9d7f2a8c57924f3
- claude/assets/infraestructura-viaria 78fbd0afb18b324303ecfc9cef9ec541e1586361
- claude/assets/misericordia-real 1f5e2c24e7d8c0882dd4f0c4aeb8f29f042f003c
- claude/assets/trono-clemencia f35196c5d8a40305ba81066814a5ef726ff314b8
- claude/assets/tunicas-cofradia 15ee68efcdf092dc394c7729070085f3824b4237
- claude/assets/viveiro-arquitectura 42a6c45c7bb3ea876e957b64536a72a1d3d9241b
- claude/assets/viveiro-humano 18fb2cc3c64dc8473b6e59af937b303deaf1d790
- claude/assets/viveiro-real 8ad1e5940296b125360d067da8af941d14d2ef9d
- claude/assets/viveiro-real-fase2 89e89b1cce814f951296d2e7b5f8dd3b8c07a298
- claude/assets/viveiro-urbano 553c279549836c00d1f8f91846a90d8799f78020
- claude/capilla-interior-hiperrealista 05d3bcf869c9105c5f63aa4dbc900f1944baa72b
- claude/clemencia-reconstruccion-facial 1cfcbb05ba46b2df76b9a91712c2a2dea46db57a
- claude/ecce-homo-reconstruccion-facial 6dff05d18abe6d14d54329fa611354a2f38f8a65
- claude/graficos-integrado 125b6ec0a16b35d19ab0abd6c359d7fdd43d0738
- claude/juego-integrado 3af4bfeb02a5b055d00996ac8804050c0c5038ec
- claude/patrimonio-01-altar-mayor 4a7b6f158d2b315e31ab27fb4bab2fce056f93b9
- claude/revolucion-grafica-0380 b89ae0235404c5a5e56988113f94d17e5cd7b57c
- claude/viveiro-fluido 95b8293d85a95bb4ba8cd8c21a5f176a18b5defe
- consolidacion-oeste-norte-0130 4573b50f18f409bb5ed3b8631e30137cc902d994
- dev/viveiro-g6-h5-h6-0200 cda8a6bd212d28e1a31b49c4e4e93c5136260cab
- exterior/02-santa-maria-del-campo 3f9f686e4049f32da200c5ed6f3511f7a19ee8f5
- exterior/03-san-francisco 2cffcfe013096aabf8ac629f7c109ccc99a5d9f0
- hotfix-cruz-roja-0142 b95c7d1fd96321f09fbe3120702868b802a30f66
- hotfix-grafico-0141 6726be67f5bf059e9efe280e92c0cd23cc4f188f
- integracion/v0.26.0-astra-claude 2a32335b73707e07a1a549b4873fb10748bfabf7
- integracion/v0.29.0-astra-claude-altimetria 51fe39f12ddc28f2008e7c8378e5f27235f27c6b
- interiores/02-santa-maria-interior f3682dedbfd53c02b16b9b2ccc206288b5f781fc
- operacion-puente-0140 23f9f0b6d4a907ccbc7c71c61674057837269ca1
- pulido-0130 703dbc278b1d110acae80c64e2da035c4dc8824c
- recuperacion/v0.26.0-unificada 2a32335b73707e07a1a549b4873fb10748bfabf7
- tramos-0120 c9615e95cedde74b0fce66ef8210f51017e7740e
- v0.24.0/tejados-san-francisco 88d8e25336c8c9e3f00958076a8f41e98b586e23
- v0.25.0/concepcionistas-lourdes 3836a17cb25d1ca59b59f2013fa215483eb99ebe
- v0.28.0/altimetria-real 4655b6672105e49496cf795f9d697394dc08b6ca

## Ramas sin fusionar, guardadas como etiqueta archivo/NOMBRE

- chore/mm-skills-import-run e9ea1a018fc30f471afd385beb25ffec5bfad982
- chore/portable-mm-skills 9b0bfc1f349d5bfaf7944a43032cd7135e512cc0
- claude/assets/san-juan-magdalena b1958b608a1ab0a4945a681a591e110c997fc0fa
- correccion-acceso-0141 43e1d73495c32b749b5dde1df044d0532cc3e148
- interiores/01-capilla-misericordia e443740a696b5a22a76cdc0985702ebbf36a32ab
- interiores/01-capilla-misericordia-v1 b467244a354ad350a0f7a571a9e5ccfec686f1e9
- patrimonio/ecce-homo-clemencia e5ac548611f746604b57278ead5b80b52bc17d41
