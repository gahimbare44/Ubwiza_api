const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Produits = require('./Produits');
const Proprietaire = require('./Proprietaire');

/**
 * Modèle Sequelize pour la table mouvementstock
 * @author trenik
 * @date 29/01/2025
 */

const Mouvementstock = sequelize.define('mouvementstock', {
    ID_MOUV: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,   // Auto-génération UUID
        primaryKey: true,
        allowNull: false
    },
    TYPE_MOUV: {
        type: DataTypes.TINYINT,
        allowNull: false,
        comment: '0:Entrée,1:ajustement,2:Vente,3:liberation'
    },
    ID_PRODUITS: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    ID_PROPRIETAIRE: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    QUANTITE: {
        type: DataTypes.DECIMAL(20, 0),
        allowNull: false
    },
    PRIX_VENTE_UNITAIRE: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: true
    },
    PRIX_UNIT_ACHAT: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: true
    },
    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    freezeTableName: true,
    tableName: 'mouvementstock',
    timestamps: false
});

// 🔗 Association
Mouvementstock.belongsTo(Produits, { foreignKey: "ID_PRODUITS", as: "produit" });
Mouvementstock.belongsTo(Proprietaire, { foreignKey: "ID_PROPRIETAIRE", as: "proprietaire" });

module.exports = Mouvementstock;