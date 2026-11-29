# Intreramers
Network colaborativa entre alumnes i alumni ERAM

El portal docent utilitza les col·leccions `teachers`, `teacherPosts` i `teacherFeedbackRequests`, separades de les dades de l'espai estudiantil. Les regles de Firestore i Storage són a `firestore.rules` i `storage.rules`, vinculades des de `firebase.json`.

Abans de desplegar canvis de seguretat, revisa les regles existents del projecte Firebase. Per desplegar aquestes regles: `firebase deploy --only firestore:rules,storage`.

Les publicacions eliminades es conserven a Firestore amb el motiu i les dades de moderació; deixen d'aparèixer als llistats públics, però les persones afectades poden consultar-les a Configuració i enviar una reclamació. Les reclamacions es desen a `projectDeletionClaims` i els administradors les poden consultar des de Configuració. Desplega les regles actualitzades de Firestore perquè només els usuaris autoritzats puguin retirar publicacions o presentar reclamacions.

La comunitat docent React utilitza dades de prova i s'obre des del botó «Portal professors». Abans de servir o desplegar el portal principal, compila-la des de l'arrel del repositori:

```sh
npm run build:teacher-community
```

Per executar-la de manera independent durant el desenvolupament:

```sh
cd portal-docent-review
npm install
npm run dev
```

Les accions del prototip React encara no es desen al servidor; les dades es perden en recarregar la pàgina.

L'esquema PostgreSQL i les notes de privacitat són a [portal-docent-review/README.md](./portal-docent-review/README.md) i [portal-docent-review/schema.sql](./portal-docent-review/schema.sql).
