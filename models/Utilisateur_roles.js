const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
const Utilisateurs = require('./Utilisateurs');
const Roles = require('./Roles');


/**
* fonction model pour la creation de la table Utilisateur_roles
* @author leohab <leohab@inoviatech.com>
* @date 16/03/2025
* @returns 
*/

const Utilisateur_roles = sequelize.define("utilisateur_roles", {
    ID_PROFIL_ROLE: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
    },
    ID_UTILISATEUR: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue:null
    },
    ID_ROLE: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue:null
    },
    CAN_READ:{
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue:null
    },
    CAN_WRITE:{
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue:null
    },
    DATE_INSERTION:{
        type: DataTypes.DATE,
        allowNull:true,
        defaultValue: DataTypes.NOW
    }
}, {
    freezeTableName: true,
    tableName: 'utilisateur_roles',
    timestamps: false
})

Utilisateur_roles.belongsTo(Utilisateurs,{foreignKey:"ID_UTILISATEUR",as :'utilisateurs'})
Utilisateur_roles.belongsTo(Roles,{foreignKey:"ID_ROLE",as:"role"})
Utilisateurs.hasMany(Utilisateur_roles,{foreignKey:"ID_UTILISATEUR",as:"utilisateur_roles"})

module.exports = Utilisateur_roles