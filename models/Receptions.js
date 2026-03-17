const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Utilisateurs = require('./Utilisateurs');
const Fournisseur = require('./Fournisseur');
const Statut_reception = require('./Statut_reception');
const Proprietaire = require('./Proprietaire');

/**
 * Modèle Sequelize pour la table réception
 * @author Jean
 * @date 05/02/2024
 */


const Reception = sequelize.define('reception', {
  ID_RECEPTION: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,   // Auto-génération UUID
    primaryKey: true,
    allowNull: false
  },
  ID_UTILISATEUR: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  ID_FOURNISSEUR: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  ID_PROPRIETAIRE: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  REF_RECEPTION: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  IDSTATUT_RECEPTION: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  MONTANT_TOTAL_ACHAT: {
    type: DataTypes.DECIMAL(18, 2),
    allowNull: true
  },
  COMMENTAIRES: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  DATE_RECEPTION: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  freezeTableName: true,
  tableName: 'reception',
  timestamps: false
});

// Associations
Reception.belongsTo(Utilisateurs, { foreignKey: 'ID_UTILISATEUR', as: 'utilisateur' });
Reception.belongsTo(Fournisseur, { foreignKey: 'ID_FOURNISSEUR', as: 'fournisseur' });
Reception.belongsTo(Statut_reception, { foreignKey: 'IDSTATUT_RECEPTION', as: 'statutreception' });
Reception.belongsTo(Proprietaire, { foreignKey: 'ID_PROPRIETAIRE', as: 'proprietaire' });

module.exports = Reception;
