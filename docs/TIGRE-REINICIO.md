# Reinicio del Tigre de Álica

El usuario pidió eliminar las versiones anteriores y reconstruir el documental
desde cero porque la caricatura no se mostraba de forma fiable.

## Decisiones

- **No borrar otras marcas ni proyectos**, especialmente Café Casa Jiménez.
- Guardar el estado previo en la rama
  \`backup/tigre-de-alica-antes-de-reiniciar\`.
- Eliminar las tres composiciones históricas anteriores, sus archivos de código,
  guiones, ejemplos y pruebas viejas.
- Primera entrega: **un piloto de ocho segundos** para verificar que el tigre
  se muestra realmente en Studio, antes de volver a producir los 80 segundos.
- En el piloto el personaje es un SVG hecho desde cero que permanece montado
  durante los 240 fotogramas completos, sin depender de PNG, GIF, video, archivo
  remoto, secuencias ni cambios de escena.
- El personaje parpadea, mueve el brazo, cabecea y cambia la boca. Sus movimientos
  están vinculados a \`useCurrentFrame()\` para render determinista.
- El diseño **es una metáfora gráfica del apodo**. Manuel Lozada fue un hombre,
  no un tigre literal, y el dibujo no es un retrato documental.
- No hay voz ni música en esta etapa: no simular que esos medios existen.

## Cómo revisar

1. \`git pull --ff-only\` dentro del Codespace.
2. En Remotion Studio abrir \`Documentales > TigreDeAlicaPilotoVertical\`.
3. Avanzar la barra a los segundos 0, 2, 4, 6 y 7. Se debe ver el mismo tigre
   naranja vestido, aunque la frase de la pantalla cambie.
4. Si falla, comunicar una captura del Studio y la terminal; no volver a
   construir siete capítulos hasta depurar la presentación real.
5. Una vez aprobado el protagonista, reconstruir un documental de
   aproximadamente 80 segundos con ritmo ágil y un hook inicial, usando
   composiciones editables y fuentes históricas contrastadas.

## Borrado

El proyecto Git conserva versiones previas mediante historial y rama de respaldo.
La eliminación del documental no afecta otras composiciones de Remotion.

## Próximo paso editorial

Confirmar la caricatura y animación del piloto. Después investigar y
reescribir el guion de Manuel Lozada con apoyo de fuentes históricas antes
de elaborar el documental completo.
