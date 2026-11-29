# Intreramers · Comunitat docent

Prototip de revisió entre iguals per a docents universitaris, construït amb React, TypeScript, Vite, Tailwind CSS i Lucide. Inclou cinc tipologies de publicació, filtres, versions, revisions estructurades, valoració d'utilitat per l'autor i un formulari dinàmic.

## Executar

```sh
npm install
npm run dev
```

La interfície utilitza dades de prova en memòria; no hi ha autenticació, autorització ni persistència al servidor, i les accions es perden en recarregar la pàgina. L'esquema PostgreSQL de referència és a [`schema.sql`](./schema.sql), però encara no està connectat al prototip.

Per validar el projecte:

```sh
npm run typecheck
npm run build
```

Per obrir-la des del botó «Portal professors» del portal principal, compila-la des de l'arrel del repositori amb `npm run build:teacher-community` i serveix/desplega també `portal-docent-review/dist`.

## Catàleg de graus i assignatures

El formulari limita l'assignatura al grau ERAM seleccionat. El catàleg de [studyCatalog.ts](./src/studyCatalog.ts) s'ha contrastat amb els plans d'estudis oficials consultats el 27 de novembre de 2026:

- [Grau en Comunicació Audiovisual i Multimèdia](https://www.eram.cat/ca/estudis/grau-en-comunicacio-audiovisual-i-multimedia/pla-estudis/)
- [Grau en Moda](https://www.eram.cat/ca/estudis/grau-en-moda/pla-estudis/)
- [Grau en Arts Escèniques (Interpretació)](https://www.eram.cat/ca/estudis/grau-en-arts-esceniques/pla-estudis/)

Les assignatures optatives s'identifiquen com a tals. Abans d'activar persistència, cal carregar aquest catàleg a les taules `study_programs` i `study_courses`.

## Privacitat

La categoria «Segona opinió d'avaluació» exigeix una confirmació explícita i mostra instruccions per evitar dades identificatives. Aquesta confirmació és una declaració de l'autor, no una anonimització automàtica ni una garantia de compliment del RGPD. El prototip no puja fitxers.
