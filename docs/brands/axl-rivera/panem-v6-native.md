# Panem — revisión V6 nativa independiente

Rama feat/panem-native-v6 a partir de d11fe5798e7cfa9ef3a2f55af7ecbb402e67c10b. No reemplaza quinto corte ni la revisión local de fotografías. Se incorporan capacidades del AI Film Studio desde main 4d38da776925d7ae3929dc52579b8315646d0831, sin sobrescribir Root, producción o voces. Preserva 15308 frames a 30fps (8:30.27), 960 de apertura aprobada y 46 intervalos narrados. No se generan voces ni se consumen créditos.

## Implementación
- ARPanemDocumentalV6, resolución base 1080×1920, revisión con voz existente. No candidato ni publicación. Conserva ARPanemDocumental anterior.
- 18 intervalos con gráficos nativos, tipografía limpia, datos y diagramas originales, organizados en cambios internos según narración. En teselas, las edades y 4/20/5 papeletas siguen las referencias temporales de los cues observados: 84, 174, 276, 382, 444, 513, 596 y 674 frames dentro del plano. No se cambia la voz ni el cálculo de probabilidad.
- Los restantes 28 intervalos necesitan las fotografías específicas del storyboard. Cuando se recuperen, los planos fotográficos emplearán cámara determinista, grading y movimiento variado; no se presentan placas ausentes como entregadas. No se reutilizan clips renderizados antiguos en modo V6. Las referencias promocionales quedan excluidas de CI y solo son opt-in en revisión local; los derechos siguen pendientes.
- v6-shot-plan.json conserva cada intervalo y diferencia gráficos originales de assets pendientes. npm run panem:v6:plan emite la lista de faltantes.
- Workflow temporal de prueba de fragmento narrado de teselas y fotogramas de los gráficos nativos; no ejecuta proveedores ni publica un documental final. La apertura se conserva en código, no se revalida como parte del fragmento.

## Bloqueos
El árbol Git contiene la narración inicial, siete voces de capítulos, recursos de apertura y referencias promocionales, pero no las 46 placas de capítulos previstas ni los MP4 locales de cortes anteriores ni las diez fotos V6 locales. La búsqueda de archivos disponible no los recuperó. No se puede afirmar que el documental íntegro tenga arte nuevo. El plan de 18 gráficos reduce la dependencia de fotografías, pero hay que recuperar o generar y revisar 28 placas específicas; no usar activos genéricos. Permanecen siete incidencias de ASR/revisión de voz y mezcla y derechos por resolver. Inspeccionar el render, ajustar y verificar Full HD antes de considerar entrega.
