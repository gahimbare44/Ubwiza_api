const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');

/**
* fonction model pour la creation de la table  types comptes
* @author Albert<albertnshimirimana241@gmail.com>
* @date 27/01/2025
* @returns 
*/

const Types_comptes = sequelize.define('types_comptes', {
    ID_TYPE_COMPTE: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    LIBELLE: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    DESCRIPTION: {
        type: DataTypes.TEXT,
        allowNull: true
    },

},
    {
        freezeTableName: true,
        tableName: 'types_comptes',
        timestamps: false
    }
);
module.exports = Types_comptes;
