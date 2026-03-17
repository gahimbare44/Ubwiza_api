
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');


/**
* fonction model pour la creation de la table  marque
* @author trenik <nikuze@gmail.com>
* @date 05/02/2024
* @returns 
*/

const Categories = sequelize.define("categorieproduit", {
    ID_CATEGORIE: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
    },
    LIBELLE:{
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue:null
    },
    DATE_INSERTION:{
        type: DataTypes.DATE,
        allowNull:false,
        defaultValue: DataTypes.NOW
    },
    
}, {
    freezeTableName: true,
    tableName: 'categorieproduit',
    timestamps: false
})

module.exports = Categories