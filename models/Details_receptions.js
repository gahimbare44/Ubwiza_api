const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Produits = require('./Produits');
const Receptions = require('./Receptions');
const Proprietaire = require('./Proprietaire');


/**
 * Modèle Sequelize pour la table "details_reception"
 * @author 
 * @date 30/10/2025
 */

const Details_reception = sequelize.define('detailsreception', {
  ID_DETAIL_RECEPTION: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,   // Auto-génération UUID
    primaryKey: true,
    allowNull: false
  },
  DATE_INSERTION: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  ID_RECEPTION: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  ID_PRODUIT: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  ID_PROPRIETAIRE: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  QUANTITE: {
    type: DataTypes.DECIMAL(20, 2),
    allowNull: false
  },
  PRIX_UNIT_ACHAT: {
    type: DataTypes.DECIMAL(20, 2),
    allowNull: false
  },
  PRIX_VENTE_UNITAIRE: {
    type: DataTypes.DECIMAL(20, 2),
    allowNull: true,
    defaultValue: null
  }
}, {
  freezeTableName: true,
  tableName: 'detailsreception',
  timestamps: false
});
Details_reception.belongsTo(Produits, { foreignKey: 'ID_PRODUIT', as: 'produit' });
Details_reception.belongsTo(Receptions, { foreignKey: 'ID_RECEPTION', as: 'reception' });
Details_reception.belongsTo(Proprietaire, { foreignKey: "ID_PROPRIETAIRE", as: "proprietaire" })


module.exports = Details_reception;
