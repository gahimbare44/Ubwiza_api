const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');


/**
* fonction model pour la creation de la table  motif_liberation
* @author Jean Berchmans <icoyjeanber@gmail.bi>
* @date 29/01/2025
* @returns 
*/

const Motif_liberation = sequelize.define('motif_liberation', {
    ID_MOTIF_LIBERATION: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    MOTIF_DESCRIPTION: {
        type: DataTypes.STRING(30),
        allowNull: false
    },
    


},
    {
        freezeTableName: true,
        tableName: 'motif_liberation',
        timestamps: false
    });


module.exports = Motif_liberation;