const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Categories = require('./Categories');
const UniteMesure = require('./UniteMesure');


/**
* Fonction modèle pour la création de la table produit
* @author rosine <gahimbarerosine9@gmail.com>
* @date 28/01/2026
* @returns 
*/

const Produits = sequelize.define("produit", {
    ID_PRODUITS: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false
    },
    NOM: {
        type: DataTypes.STRING(200),
        allowNull: false,
        unique: true
    },
    STOCK_INITIAL: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: true,
        defaultValue: null
    },
    STOCK_DISPONIBLE: {
        type: DataTypes.DECIMAL(20, 0),
        allowNull: false,
        defaultValue: 0
    },
    PRIX_ACHAT: {
        type: DataTypes.DECIMAL(20, 0),
        allowNull: false,
        defaultValue: 0
    },
    PRIX_VENTE: {
        type: DataTypes.DECIMAL(20, 0),
        allowNull: false,
        defaultValue: 0
    },
    ID_CATEGORIE: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    ID_UNITM: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    ETAT: {
        type: DataTypes.TINYINT,
        allowNull: false,
        comment: '0: Désactivé, 1: Activé',
        defaultValue: 1
    },
    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    freezeTableName: true,
    tableName: 'produit',
    timestamps: false
});
Produits.belongsTo(Categories, { foreignKey: "ID_CATEGORIE", as: "categories" })
Produits.belongsTo(UniteMesure, { foreignKey: "ID_UNITM", as: "uniteMesure" })
module.exports = Produits;
