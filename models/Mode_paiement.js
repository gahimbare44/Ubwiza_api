const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');

/**
* fonction model pour la creation de la table mode_paiement
* @author Albert<albertnshimirimana241@gmail.com>
* @date 25/11/2024
* @returns 
*/

const Mode_paiement = sequelize.define('mode_paiement', {
    ID_MODE_PAIEMENT: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },

    DESCRIPTION: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
},
    {
        freezeTableName: true,
        tableName: 'mode_paiement',
        timestamps: false
    }
);
module.exports = Mode_paiement;

