const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');


const Statut_payment = sequelize.define('statuts_paiement', {
    ID_STATUT_PAIEMENT: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    
    DESCRIPTION: {
        type: DataTypes.STRING(20),
        allowNull: false
    }
},
    {
        freezeTableName: true,
        tableName: 'statuts_paiement',
        timestamps: false
    },
    

);

module.exports = Statut_payment;