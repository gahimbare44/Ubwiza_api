const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');


/**
* fonction model pour la creation de la table  status_liberation
* @author Jean Berchmans <icoyjeanber@gmail.bi>
* @date 29/01/2025
* @returns 
*/


const Status_liberation = sequelize.define('status_liberation', {
    ID_STATUS_LIBERATION: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    STATUT: {
        type: DataTypes.STRING(30),
        allowNull: false
    },
    


},
    {
        freezeTableName: true,
        tableName: 'status_liberation',
        timestamps: false
    });


module.exports = Status_liberation;