# Mise en ligne

Le site tourne en 4 conteneurs : Postgres, l'API Spring, le serveur Node (SSR) et Caddy, qui reçoit tout le trafic et obtient le certificat HTTPS tout seul.

## 1. Ce qu'il faut

- **Un VPS** sous Debian 13 ou Ubuntu 24.04, avec **4 Go de RAM** (la construction des images Java et Angular est gourmande ; 2 Go peuvent suffire une fois le site lancé, mais pas pour construire).
- **Un nom de domaine**, dont on peut modifier les enregistrements DNS.
- Les branches de travail fusionnées dans `main` et poussées sur GitHub, pour les deux dépôts.

## 2. Préparer le serveur

Connecté en SSH sur le VPS :

```sh
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
```

Se déconnecter puis se reconnecter pour que le groupe `docker` soit pris en compte.

Pare-feu : seuls SSH, HTTP et HTTPS doivent être ouverts.

```sh
sudo apt install -y ufw
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443
sudo ufw enable
```

> Docker ouvre lui-même les ports qu'il publie, même avec `ufw`. Ce n'est pas un problème ici : seul Caddy publie des ports (80 et 443). La base et l'API ne sont jamais exposées.

## 3. Faire pointer le domaine

Chez le registraire du domaine, créer un enregistrement **A** pour `amisdubonbourgogne.be` vers l'adresse IPv4 du VPS (et un **AAAA** vers son IPv6 si le VPS en a une).

Vérifier avant d'aller plus loin, depuis n'importe quelle machine :

```sh
dig +short amisdubonbourgogne.be
```

Tant que l'adresse du VPS n'apparaît pas, Caddy ne pourra pas obtenir le certificat HTTPS.

## 4. Récupérer le code

Les deux dépôts doivent être côte à côte : le compose du front construit le back depuis `../amisdubonbourgogne-web`.

```sh
mkdir ~/amisdubonbourgogne && cd ~/amisdubonbourgogne
git clone https://github.com/EthanPyr2/amisdubonbourgogne-web.git
git clone https://github.com/EthanPyr2/amisdubonbourgogne-front.git
cd amisdubonbourgogne-front
```

## 5. Le fichier `.env`

```sh
cp .env.example .env
chmod 600 .env
openssl rand -base64 24
```

Ouvrir `.env` et remplir :

- `DOMAIN` : le domaine, sans `https://` ni `/` final ;
- `DB_PASSWORD` : un mot de passe généré avec `openssl rand -base64 24` ;
- `ADMIN_USERNAME` et `ADMIN_PASSWORD` : les identifiants de l'admin du site (un autre mot de passe généré).

La ligne `COMPOSE_FILE` fait que `docker compose` charge automatiquement `compose.prod.yaml` : toutes les commandes ci-dessous l'utilisent sans le préciser. S'il manque une valeur obligatoire, `docker compose` refuse de démarrer et dit laquelle.

> Le mot de passe de la base n'est pris en compte qu'à la **première** création du volume. Le changer ensuite dans `.env` ne change pas celui de Postgres.

## 6. Lancer

```sh
docker compose up -d --build
docker compose logs -f proxy
```

La première construction prend plusieurs minutes. Dans les journaux de Caddy, on doit voir `certificate obtained successfully` : le site est alors en ligne sur `https://amisdubonbourgogne.be`. `Ctrl+C` quitte les journaux sans arrêter le site.

Les conteneurs redémarrent seuls après un plantage ou un redémarrage du VPS.

## 7. Transférer les vins

Sur la machine de développement, depuis `amisdubonbourgogne-front` (le site local doit tourner) :

```sh
COMPOSE=podman-compose ./scripts/backup.sh
scp backups/amis_bourgogne-*.dump utilisateur@ip-du-vps:~/amisdubonbourgogne/amisdubonbourgogne-front/
```

Puis sur le VPS, en remplaçant le nom du fichier :

```sh
docker compose stop api
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' < amis_bourgogne-AAAA-MM-JJ_HHMM.dump
docker compose start api
rm amis_bourgogne-*.dump
```

`--clean` remplace tout le contenu de la base du VPS par celui de la sauvegarde.

## 8. Sauvegardes automatiques

Une sauvegarde chaque nuit à 3 h, gardée 14 jours dans `backups/` :

```sh
crontab -e
```

et ajouter la ligne :

```
0 3 * * * $HOME/amisdubonbourgogne/amisdubonbourgogne-front/scripts/backup.sh >> $HOME/backup.log 2>&1
```

Ces sauvegardes sont sur le même serveur : si le VPS est perdu, elles le sont aussi. Il faut en garder une copie ailleurs, au choix :

- activer les sauvegardes automatiques proposées par l'hébergeur (souvent +20 % du prix) ;
- ou récupérer régulièrement le dossier depuis son ordinateur :
  ```sh
  rsync -a utilisateur@ip-du-vps:amisdubonbourgogne/amisdubonbourgogne-front/backups/ ~/sauvegardes-amisdubonbourgogne/
  ```

Restaurer une sauvegarde : mêmes commandes qu'au point 7.

## 9. Mettre à jour le site

Après avoir poussé des modifications sur `main` :

```sh
cd ~/amisdubonbourgogne
git -C amisdubonbourgogne-web pull
git -C amisdubonbourgogne-front pull
cd amisdubonbourgogne-front
./scripts/backup.sh
docker compose up -d --build
```

Docker reconstruit les images et ne recrée que les conteneurs qui ont changé. Les migrations Flyway s'appliquent au démarrage de l'API, d'où la sauvegarde juste avant.

## 10. Après la mise en ligne

- Vérifier `https://amisdubonbourgogne.be/robots.txt` et `/sitemap.xml` : les adresses doivent commencer par `https://amisdubonbourgogne.be`.
- Déclarer le site et son sitemap dans [Google Search Console](https://search.google.com/search-console).
- Tester un aperçu de partage avec le [débogueur de Facebook](https://developers.facebook.com/tools/debug/) et les données produit avec le [test des résultats enrichis](https://search.google.com/test/rich-results).

## Dépannage

| Symptôme | Cause probable |
|---|---|
| Pas de HTTPS, erreurs de certificat dans `docker compose logs proxy` | Le DNS ne pointe pas encore vers le VPS, ou le port 80/443 est bloqué |
| Erreur 400 sur toutes les pages | `DOMAIN` ne correspond pas exactement à l'adresse visitée (par exemple `www.` en plus) |
| « Aucun vin trouvé » juste après un démarrage | L'API démarre encore : attendre 20 à 30 secondes |
| Construction interrompue (`killed`, `exit code 137`) | Mémoire insuffisante pendant la construction : prendre un VPS de 4 Go |

Journaux d'un service : `docker compose logs -f api` (ou `db`, `front`, `proxy`).
