const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Utilisateurs = require('./Utilisateurs');

/**
* fonction model pour la creation de la table  rapport_journalier
* @author leonard <habiyakareleonard2019@gmail.bi>
* @date 25/02/2025
* @returns 
*/


const Rapport_journalier =sequelize.define('rapport_journalier',{
    ID_RAPPORT_JOURNALIER:{
        type:DataTypes.INTEGER,
        primaryKey:true,
        autoIncrement:true,
        allowNull:false
    },
    ID_UTILISATEUR_RAPPORTER:{
        type:DataTypes.INTEGER,
        allowNull:false
    }, 
    ID_UTILISATEUR_CONSULTER:{
        type:DataTypes.INTEGER,
        allowNull:true
    }, 
    CODE_RAPPORT:{
        type:DataTypes.STRING(10),
        allowNull:false
    }, 
    DATE_DEBUT:{
        type:DataTypes.DATE,
        allowNull:false
    }, 
    DATE_FIN:{
        type:DataTypes.DATE,
        allowNull:false
    }, 
    TOTAL:{
        type:DataTypes.DECIMAL(20,2),
        allowNull:true
    }, 
    DETTE_OCTROYEE:{
        type:DataTypes.DECIMAL(20,2),
        allowNull:true
    },
    DETTE_PAYEE:{
        type:DataTypes.DECIMAL(20,2),
        allowNull:true
    },
    CASH:{
        type:DataTypes.DECIMAL(20,2),
        allowNull:true
    },
    ETAT_RAPPORT:{
        type:DataTypes.TINYINT(2),
        allowNull:false,
        defaultValue:1
    },
    COMMENTAIRES:{
        type:DataTypes.TEXT,
        allowNull:true
    },
    EXCEDANT:{
        type:DataTypes.DECIMAL(20,2),
        allowNull:true
    },
    COMMENTAIRE_VALID:{
        type:DataTypes.TEXT,
        allowNull:true
    },
    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },     
},
{
    freezeTableName:true,
    tableName: 'rapport_journalier',
    timestamps: false
});

Rapport_journalier.belongsTo(Utilisateurs,{foreignKey:'ID_UTILISATEUR_RAPPORTER', as: 'utilisateur_rappoter'})
Rapport_journalier.belongsTo(Utilisateurs,{foreignKey:'ID_UTILISATEUR_CONSULTER', as: 'utilisateur_consulter'})

module.exports=Rapport_journalier;