const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');

/**
* fonction model pour la creation de la table  fournisseur
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 05/02/2024
* @returns 
*/

const Fournisseur = sequelize.define('fournisseur', {
    ID_FOURNISSEUR: {
      type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false
    },
    NOM_COMPLET: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    NIF: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    ADRESSE: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    TEL: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    EMAIL: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    ETAT: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 0
    },

    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
},
    {
        freezeTableName: true,
        tableName: 'fournisseur',
        timestamps: false
    });

module.exports = Fournisseur;