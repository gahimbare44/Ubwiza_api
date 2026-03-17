const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');

/**
* fonction model pour la creation de la table  statut commandes accessoires
** @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 05/02/2024
* @returns  
*/


const Statut_cmdaccessoires =sequelize.define('statut_cmdaccessoires',{
    IDSTATUT_CMD_ACCESSOIRES:{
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
    tableName: 'statut_cmdaccessoires',
    timestamps: false
});

module.exports=Statut_cmdaccessoires;