const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');


/**
* fonction model pour la creation de la table  marque
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 05/02/2024
* @returns 
*/

const Statut_requis = sequelize.define("statut_requis", {
    IDSTATUT_REQUIS : {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
    },
    DESCRIPTION:{
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue:null
    }, 
    
}, {
    freezeTableName: true,
    tableName: 'statut_requis',
    timestamps: false
});

module.exports=Statut_requis;