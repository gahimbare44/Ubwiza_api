const path = require('path')

const IMAGES_DESTINATIONS = {
    utilisateurs: path.sep + 'uploads' + path.sep + 'images' + path.sep + 'utilisateurs',
    fournisseurs: path.sep + 'uploads' + path.sep + 'images' + path.sep + 'fournisseurs',
    produits: path.sep + 'uploads' + path.sep + 'images' + path.sep + 'produits',
    livreurs: path.sep + 'uploads' + path.sep + 'images' + path.sep + 'livreurs',
    produits_finis: path.sep + 'uploads' + path.sep + 'images' + path.sep + 'produits_finis',
    bouteuilles: path.sep + 'uploads' + path.sep + 'images' + path.sep + 'bouteuilles',
    carton: path.sep + 'uploads' + path.sep + 'images' + path.sep + 'carton',
    employe: path.sep + 'uploads' + path.sep + 'images' + path.sep + 'employe',
    versionaccess: path.sep + 'uploads' + path.sep + 'images' + path.sep + 'versionaccess',
    justificationCheque: path.sep + "uploads" + path.sep + "images" + path.sep + "justificationCheque",
}

module.exports = IMAGES_DESTINATIONS