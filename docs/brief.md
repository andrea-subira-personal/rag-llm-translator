# Brief: AS-TRA, traductor local de japonés a español

**Estado:** implementada; falta validar la calidad con documentos reales
**Alcance:** v1

## 1. Problema

Traducir documentos técnicos y laborales del japonés exige algo más que entender cada frase:

- **Terminología:** un mismo término debe traducirse siempre igual, y como lo usa la empresa.
- **Contexto:** el japonés omite sujetos y referencias que están en otra parte del documento.
- **Precisión:** un límite, una cifra o una prohibición mal traducidos tienen consecuencias.
- **Confidencialidad:** los documentos no pueden enviarse a un servicio externo.

## 2. Usuario y uso

Una sola persona, que sabe japonés y revisa el resultado. El sistema prepara un borrador fiable y
señala qué comprobar; la decisión final es siempre de quien revisa.

## 3. Qué hace la v1

1. **Traduce** PDF con texto, Word, Excel y texto plano, segmento a segmento.
2. **Consulta** antes de traducir:
   - el glosario propio y los términos fijados para ese texto;
   - las traducciones aprobadas anteriormente;
   - otros pasajes del mismo documento;
   - una referencia de gramática.
3. **Anota** lo que ha tenido que suponer: género, sujeto omitido, término ambiguo.
4. **Avisa** con comprobaciones automáticas de cifras, límites, glosario y texto sin traducir.
5. **Responde preguntas** en español sobre el documento, con citas comprobadas.
6. **Aprende** de las correcciones aprobadas, solo desde la terminal.
7. **Ofrece una web local** donde cada texto tiene su traducción, su
   glosario y su memoria, y se puede descargar, imprimir o borrar.

## 4. Qué no hace la v1

- Traducir de otros idiomas: si el texto no está en japonés, se cancela y se avisa.
- Leer documentos escaneados (OCR) o texto dentro de imágenes.
- Reproducir la maquetación: el Word de salida contiene solo párrafos.
- Leer encabezados, pies de página, notas o cuadros de texto de Word.
- Consultar un diccionario general. La candidata es JMdict, que hay que descargar.
- Traducir de español a japonés.
- Usar API de pago.
- Aprobar traducciones o hacer preguntas desde la web: por ahora, solo en la terminal.

## 5. Éxito

| Qué se mide | Criterio para la v1 |
|---|---|
| Glosario | Al menos el 95 % de los términos con la traducción acordada |
| Cifras y límites | Ningún error sin avisar |
| Preguntas | Cita el fragmento clave en al menos el 80 % y reconoce cuándo no hay respuesta |
| Calidad | Al menos el 80 % de los segmentos aprobados sin cambios o con retoques menores |

Los umbrales son provisionales. La calidad solo puede medirse con documentos reales y revisión
humana, y está pendiente.

## 6. Restricciones

- **Privacidad:** documentos, traducciones y memoria no salen del equipo ni se suben a git.
- **Hardware:** 8 GB de VRAM y 32 GB de RAM. Los dos modelos no caben a la vez.
- **Coste:** sin gasto por uso.

## 7. Riesgos

| Riesgo | Cómo se afronta |
|---|---|
| Una traducción fluida pero incorrecta parece buena | Comprobaciones que no dependen del modelo y revisión humana |
| El modelo no detecta todas las ambigüedades | Las notas ayudan, pero su ausencia no garantiza nada |
| Un error aprobado se repite | Solo entra en memoria lo marcado; aprobar de nuevo lo sustituye |
| Los ejemplos son más fáciles que los documentos reales | Repetir la evaluación con documentos propios |
