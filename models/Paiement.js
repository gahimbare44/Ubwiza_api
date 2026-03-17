const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Vente = require('./Ventes');
const Types_paiement = require('./Types_paiement');
const Statut_payment = require('./Statut_payment');
const Utilisateurs = require('./Utilisateurs');
const Compte = require('./Compte');
const Proprietaire = require('./Proprietaire');


/**
* fonction model pour la creation de la table paiements
* @author Albert<albertnshimirimana241@gmail.com>
* @date 27/01/2025
* @returns 
*/

const Paiement = sequelize.define('paiement', {
    ID_PAIEMENT: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,   // Auto-génération UUID
        primaryKey: true,
        allowNull: false
    },
    ID_VENTE: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    ID_PROPRIETAIRE: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },

    ID_UTILISATEUR: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    MONTANT_PAYE: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: true
    },
    MONTANT_PAIEMENT: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: true,
        defaultValue: 0.00
    },
    REF_PAIEMENT: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    MONTANT_REN: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: true
    },
    COMMENTAIRE: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    ID_STATUT_PAYEMENT: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    DATE_ECHEANCE: {
        type: DataTypes.DATE,
        allowNull: true,

    },
    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },



},
    {
        freezeTableName: true,
        tableName: 'paiement',
        timestamps: false
    }
);


Paiement.belongsTo(Vente, { foreignKey: 'ID_VENTE', as: 'venteP' })

Paiement.belongsTo(Statut_payment, { foreignKey: "ID_STATUT_PAYEMENT", as: "statut_paiement" })
Paiement.belongsTo(Utilisateurs, { foreignKey: "ID_UTILISATEUR", as: "utilisateurcompt" })
Paiement.belongsTo(Proprietaire, { foreignKey: "ID_PROPRIETAIRE", as: "proprietaire" })
module.exports = Paiement;

