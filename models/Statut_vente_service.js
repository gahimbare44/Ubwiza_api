const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');


/**
* fonction model pour la creation de la table  statutventeservice
* @author Albert <albertnshimirimana241@gmail.com>
* @date 13/02/2025
* @returns 
*/

const Statut_vente_service =sequelize.define('statutventeservice',{
    ID_STATUT_VENTE_SERV:{
        type:DataTypes.INTEGER,
        primaryKey:true,
        autoIncrement:true,
        allowNull:false
    },
    DESCRIPTION:{
        type:DataTypes.STRING(50),
        allowNull:false
    },       
},
{
    freezeTableName:true,
    tableName: 'statutventeservice',
    timestamps: false
});

module.exports = Statut_vente_service;