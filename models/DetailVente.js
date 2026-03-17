const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Vente = require('./Ventes');
const Produits = require('./Produits');
const Proprietaire = require('./Proprietaire');

/**
 * Modèle Sequelize pour la table detailvente
 * @author trenik
 * @date 29/01/2025
 */

const DetailVente = sequelize.define('detailvente', {
    ID_DETAIL_VENTE: {
       type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false
    },
    ID_VENTE: {
        type: DataTypes.STRING(100),
        allowNull: false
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
        type: DataTypes.DECIMAL(20, 2),
        allowNull: false,
        defaultValue: 0.00
    },
    PRIX_TOTAL_TVA: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: false,
        defaultValue: 0.00
    },
    PRIX_UNIT_HTVA: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: false
    },
    PRIX_UNIT_TVA: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: false,
        defaultValue: 0.00
    },
    PRIX_ACHAT: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: true
    },
    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false
    }
}, {
    freezeTableName: true,
    tableName: 'detailvente',
    timestamps: false
});

// 🔗 Associations
DetailVente.belongsTo(Vente, { foreignKey: "ID_VENTE", as: "vente" });
DetailVente.belongsTo(Produits, { foreignKey: "ID_PRODUITS", as: "produit" });
DetailVente.belongsTo(Proprietaire, { foreignKey: "ID_PROPRIETAIRE", as: "proprietaire" })

module.exports = DetailVente;
