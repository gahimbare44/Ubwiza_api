const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');

/**
* fonction model pour la creation de la table  statut reception
 *@author Jean Berchmans <icoyjeanber@gmail.com>
* @date 05/02/2024
* @returns 
*/

const Statut_reception =sequelize.define('statut_reception',{
    IDSTATUT_RECEPTION:{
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
    tableName: 'statut_reception',
    timestamps: false
});

module.exports=Statut_reception;