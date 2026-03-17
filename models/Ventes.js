const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Utilisateurs = require('./Utilisateurs');
const StatutVente = require('./StatutVentes');
const Client = require('./Gerer/Client_model');
const Proprietaire = require('./Proprietaire');


/**
* fonction model pour la table  vente
* @author leonard<habiyakareleonard2019@gmail.com>
* @date 18/02/2024
* @returns 
*/
const Ventes = sequelize.define('vente', {
    ID_VENTE: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,   // Auto-génération UUID
        primaryKey: true,
        allowNull: false
    },
    ID_UTILISATEUR: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    ID_PROPRIETAIRE: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    ID_CLIENT: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    NUMERO_VENTE: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    TOTAL_VENTE: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    MONTANT_PAYE: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    MONTANT_REM: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    RESTE_A_PAYE: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    TVA: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    ID_STATUT_VENTE: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    DATE_VENTE: {
        type: DataTypes.DATE,
        allowNull: false
    },
    DATE_GARANTIE: {
        type: DataTypes.DATE,
        allowNull: false
    },
    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    COMMANTAIRE: {
        type: DataTypes.STRING(255),
        allowNull: true
    }
}, {
    freezeTableName: true,
    tableName: 'vente',
    timestamps: false
});

// Définition des associations
Ventes.belongsTo(Utilisateurs, { foreignKey: "ID_UTILISATEUR", as: "utilisateur" });
Ventes.belongsTo(Client, { foreignKey: "ID_CLIENT", as: "clients" });
Ventes.belongsTo(StatutVente, { foreignKey: "ID_STATUT_VENTE", as: "statVente" });
Ventes.belongsTo(Proprietaire, { foreignKey: "ID_PROPRIETAIRE", as: "proprietaire" });

module.exports = Ventes;
