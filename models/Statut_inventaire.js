const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');

/**
* fonction model pour la creation de la table  statut invenatire
* @author leonard <habiyakareleonard2019@gmail.bi>
* @date 21/01/2025
* @returns 
*/

const Statut_inventaire =sequelize.define('statut_inventaire',{
    IDSTATUT_INVENTAIRE:{
        type:DataTypes.INTEGER,
        primaryKey:true,
        autoIncrement:true,
        allowNull:false
    },
    DESCRIPTION:{
        type:DataTypes.STRING(30),
        allowNull:false
    },       
},
{
    freezeTableName:true,
    tableName: 'statut_inventaire',
    timestamps: false
});

module.exports=Statut_inventaire;