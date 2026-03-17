
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');


const Proprietaire = sequelize.define('proprietaire', {
    ID_PROPRIETAIRE: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    NOM_PRENOM_RESAUSOCIAUX: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    NIF: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    RC: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    BP: {
        type: DataTypes.STRING(10),
        allowNull: true
    },
    TELEPHONE: {
        type: DataTypes.STRING(12),
        allowNull: false
    },
    PROVINCE: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    COMMUNE: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    ZONNE: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    QUARTIER: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    AVENUE: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    RUE: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    NUMERO_RUE: {
        type: DataTypes.STRING(20),
        allowNull: true
    },


    IS_CENTRE_FISCAL: {
        type: DataTypes.STRING(20),
        allowNull: false,
    },
    SECTEUR_ACTIVITES: {
        type: DataTypes.STRING(250),
        allowNull: false
    },
    FORME_JURDIQUE: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    IS_ASSIJESTI: {
        type: DataTypes.TINYINT,
        allowNull: false,
    },
    IS_ASSIJETTI_TC: {
        type: DataTypes.TINYINT,
        allowNull: false,
    },
    IS_ASSIJETTI_PFL: {
        type: DataTypes.TINYINT,
        allowNull: false,
    },
    IS_TYPE_CONTRIBUABLE: {
        type: DataTypes.TINYINT,
        allowNull: false,
    },

    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    freezeTableName: true,
    tableName: 'proprietaire',
    timestamps: false
});



module.exports = Proprietaire;


