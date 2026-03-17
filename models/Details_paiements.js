
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Paiement = require('./Paiement');
const Utilisateurs = require('./Utilisateurs');
const Proprietaire = require('./Proprietaire');



/**
* fonction model pour la creation de la table  details_paiements
* @author albert <albertnshimirimana241@gmail.com>
* @date 29/01/2025
* @returns 
*/


const Details_paiements = sequelize.define('details_paiements', {
    ID_DETAILS_PAIEM: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false
    },
    ID_PAIEMENT: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    MONTANT_PAYE: {
        type: DataTypes.DECIMAL(20, 2),
        allowNull: false
    },
    ID_UTILISATEUR: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
       ID_PROPRIETAIRE: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    NUMERO_CHEQUE: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    MODE_PAIEMENT: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    CHEQUE: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    DATE_PAIEMENT: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    ETAT: {
        type: DataTypes.TINYINT,
        allowNull: false
    },
    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
},
    {
        freezeTableName: true,
        tableName: 'details_paiements',
        timestamps: false
    });
Details_paiements.belongsTo(Paiement, { foreignKey: "ID_PAIEMENT", as: "paiem" });
Details_paiements.belongsTo(Utilisateurs, { foreignKey: "ID_UTILISATEUR", as: "utilisateur" })
Details_paiements.belongsTo(Proprietaire, { foreignKey: "ID_PROPRIETAIRE", as: "proprietaire" })

module.exports = Details_paiements;