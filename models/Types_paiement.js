const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');

/**
* fonction model pour la creation de la table types_paiement
* @author Albert<albertnshimirimana241@gmail.com>
* @date 25/11/2024
* @returns 
*/

const Types_paiement = sequelize.define('types_paiement', {
    ID_TYPE_PAIEMENT: {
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
        tableName: 'types_paiement',
        timestamps: false
    }
);
module.exports = Types_paiement;

