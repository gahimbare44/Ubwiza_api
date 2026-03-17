const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../../utils/sequerize');
const Client = sequelize.define('client', {
    ID_CLIENT: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false
    },
    NOM_CLIENT: {
        type: Sequelize.STRING,
        allowNull: false,
    },

    TEL: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true
    },

    ADRESSE_CLIENT: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    IS_ASSUJETTI: {
        type: DataTypes.TINYINT,
        allowNull: true,
        defaultValue: 0
    },
    DATE_INSERTION: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
},
    {
        freezeTableName: true,
        tableName: 'client',
        timestamps: false
    }
);


module.exports = Client;