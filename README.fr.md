# Indicateur de tarif DeepSeek

[Русский](README.md) · [English](README.en.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [Português](README.pt.md)

> **Généré par IA.** Ce plugin — code, tests, documentation, traductions et illustrations — a été entièrement généré par une intelligence artificielle.

`@local/deepseek-tariff-indicator` est un plugin pour DeepSeek Harness. Il affiche le tarif actuel de l’API DeepSeek — **PEAK** ou **OFF-PEAK** — directement dans le sélecteur de modèle de la zone de saisie du chat et met à jour chaque seconde le compte à rebours jusqu’au prochain changement de tarif.

Dépôt : [mpu3275/deepseek-tariff-indicator](https://github.com/mpu3275/deepseek-tariff-indicator).

- L’indicateur n’apparaît que pour les routes officielles DeepSeek (`deepseek-account` et `deepseek-official`) ; les modèles tiers et les revendeurs ne l’affichent pas.
- En **PEAK**, le badge, le point et le texte deviennent rouges. **OFF-PEAK** utilise le vert du thème.
- Le survol indique précisément quand et vers quel tarif le changement aura lieu, dans le fuseau horaire local.
- Tous les calculs sont effectués dans le navigateur à partir de l’horloge système. Le plugin n’effectue aucune requête réseau, ne lit pas les conversations et n’envoie aucune donnée.

## Captures d’écran

### OFF-PEAK

![Badge vert OFF-PEAK avec compte à rebours à côté du modèle sélectionné](docs/screenshots/off-peak.png)

### PEAK

![Badge rouge PEAK avec compte à rebours à côté du modèle sélectionné](docs/screenshots/peak.png)

Les captures ont été faites dans un DeepSeek Harness en cours d’exécution. L’état
PEAK de la deuxième capture a été reproduit en décalant temporairement l’horloge
dans DevTools ; le badge et son style sont réels.

## Langues

Les infobulles de tarif et la description du plugin affichée dans le Plugin
Manager sont traduites dans les langues intégrées de DeepSeek Harness `ru`, `en`,
`zh`, `ja`, `es`, `fr`, `de` et `pt` : russe, anglais, chinois simplifié,
japonais, espagnol, français, allemand et portugais. Les descriptions et les
titres se trouvent dans `locale/*.json` ; les textes de l’interface dans
`client.js`. L’anglais est utilisé lorsqu’aucune traduction n’est disponible. Le
README est également traduit dans les huit langues.

## Horaires

Le plugin suit la [page officielle des tarifs DeepSeek](https://api-docs.deepseek.com/quick_start/pricing/) :

- **PEAK** — du lundi au vendredi de 01:00 à 04:00 et de 06:00 à 10:00 UTC, hors jours fériés chinois.
- **OFF-PEAK** — tout le reste du temps, y compris les week-ends et les jours fériés chinois en entier.

Les limites sont exprimées en UTC : le résultat ne dépend donc pas du fuseau
horaire de l’utilisateur. Le calendrier des jours fériés chinois pour 2026 et
2027 est inclus d’après les avis officiels du gouvernement chinois :

- [2026](https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm) ;
- [2027](https://www.gov.cn/zhengce/content/202611/content_7085101.htm).

Les week-ends travaillés au titre des jours de compensation ne rendent pas les
week-ends PEAK : DeepSeek indique explicitement que toutes les heures de week-end
sont OFF-PEAK. Pour les années hors 2026–2027, seule la règle des jours ouvrés
s’applique ; il faudra compléter le calendrier à la publication du prochain
calendrier. Tant que le calendrier ne couvre pas l’année en cours ou l’année du
prochain changement, l’infobulle signale explicitement que les exceptions pour
jours fériés ne sont pas appliquées.

## Emplacement de l’indicateur

Le plugin s’intègre dans l’emplacement standard `conversation.input.model.label`
à l’intérieur du sélecteur de modèle. Il n’est pas répété dans la liste
déroulante ni dans ses lignes : le nom normal du modèle y reste affiché. Si la
barre d’outils manque de place, DeepSeek Harness réduit le libellé du modèle à
une icône, comme pour le sélecteur standard.

Exemples :

- `PEAK · 03:25:18` — badge rouge ;
- `OFF-PEAK · 11:56:03` — badge vert ;
- le week-end, le compte à rebours peut dépasser un jour, par exemple `OFF-PEAK · 63:00:00`.

## Installation

Téléchargez l’archive `.tgz` depuis
[GitHub Releases](https://github.com/mpu3275/deepseek-tariff-indicator/releases/latest)
et collez son lien direct dans **Plugins → Add plugin**. DSH installe le plugin
avec son gestionnaire de paquets intégré ; Git et npm ne sont pas nécessaires.

Pour le développement local, le répertoire `deepseek-tariff-indicator` est un
paquet local. Installez-le via **Plugins → Add plugin** en sélectionnant ce
répertoire, ou avec l’action `install_bundle` de `plugin_manager` et le chemin
absolu vers celui-ci. Le paquet n’a aucune dépendance.

Après l’installation, actualisez la fenêtre de DeepSeek Harness si l’interface
ne s’est pas mise à jour automatiquement. Le plugin ne demande aucune
configuration. Le désactiver ou le supprimer retire le badge, ses styles, le
minuteur et les dictionnaires.

## Vérification

Les tests s’exécutent avec le Node.js intégré :

```text
node --test tests/*.test.mjs
```

Ils vérifient les limites des plages PEAK, les week-ends, les jours fériés
2026–2027, le compte à rebours, le formatage, la détection du fournisseur, les
traductions en huit langues, les métadonnées, les captures et l’enregistrement
de l’emplacement.
