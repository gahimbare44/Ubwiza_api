const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');


/**
* fonction model pour la creation de la table  statutvente 
* @author albert <albertnshimirimana241@gmail.com>
* @date 24/01/2025
* @returns 
*/

const Statut_vente =sequelize.define('statutvente',{
    ID_STATUT_VENTE:{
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
    tableName: 'statutvente',
    timestamps: false
});

module.exports = Statut_vente;