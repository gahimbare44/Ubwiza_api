const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');


const Types_de_compte = sequelize.define('types_de_compte', {
    ID_TYPE_COMPTE: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    LIBELLE: {
        type: DataTypes.STRING(255),
        allowNull: false
  
    },
},
    {
        freezeTableName: true,
        tableName: 'types_de_compte',
        timestamps: false
    }
);

module.exports = Types_de_compte;