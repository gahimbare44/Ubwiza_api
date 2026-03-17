const express = require("express")
const { Op } = require("sequelize")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Validation = require("../../class/Validation");
const Statut_vente = require("../../models/Statut_Ventes");


/**
* Modifier le statut vente  via son id
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 12/03/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const updatestatutvente = async (req, res) => {

    try {
        const { ID_STATUT_VENTE } = req.params;
        const { DESCRIPTION } = req.body
        const data = { ...req.body };
        const validation = new Validation(data, {
            DESCRIPTION: {
                required: true,
                length: [1, 20],
                alpha: true
            }

        }, {
            DESCRIPTION: {
                required: "Ce champ est obligatoire",
                length: "La description ne doit pas depasser max(20 caracteres)",
                alpha: "La description est invalide"
            }
        })
        await validation.run()
        const isValid = await validation.isValidate()
        if (!isValid) {
            const errors = await validation.getErrors()
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Probleme de validation des donnees",
                result: errors
            })
        }

        const statvente = await Statut_vente.update({
            DESCRIPTION
        }, {
            where: { ID_STATUT_VENTE: ID_STATUT_VENTE }
        })


        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Les statut vente a modifie avec succes",
            result: statvente
        });

    } catch (error) {
        console.log(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }

};




/**
* Permet d'afficher les medicaments via son id
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 21/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search } = req.query

        const defaultSortField = "ID_STATUT_VENTE"
        const defaultSortDirection = "ASC"
        const sortColumns = {
            statutvente: {
                as: "statutvente",
                fields: {
                    ID_STATUT_VENTE: "ID_STATUT_VENTE",
                    DESCRIPTION: 'DESCRIPTION',
                }
            },

        }

        var orderColumn, orderDirection

        // sorting
        var sortModel
        if (sortField) {
            for (let key in sortColumns) {
                if (sortColumns[key].fields.hasOwnProperty(sortField)) {
                    sortModel = {
                        model: key,
                        as: sortColumns[key].as
                    }
                    orderColumn = sortColumns[key].fields[sortField]
                    break
                }
            }
        }
        if (!orderColumn || !sortModel) {
            orderColumn = sortColumns.statutvente.fields.ID_STATUT_VENTE
            sortModel = {
                model: 'statutvente',
                as: sortColumns.statutvente.as
            }
        }

        // ordering
        if (sortOrder == 1) {
            orderDirection = 'ASC'
        } else if (sortOrder == -1) {
            orderDirection = 'DESC'
        } else {
            orderDirection = defaultSortDirection
        }

        // searching
        const globalSearchColumns = [
            "ID_STATUT_VENTE",
            'DESCRIPTION',
        ]
        var globalSearchWhereLike = {}
        if (search && search.trim() != "") {
            const searchWildCard = {}
            globalSearchColumns.forEach(column => {
                searchWildCard[column] = {
                    [Op.substring]: search
                }
            })
            globalSearchWhereLike = {
                [Op.or]: searchWildCard
            }
        }
        const result = await Statut_vente.findAndCountAll({
            offset: parseInt(first),
            order: [
                [
                    //sortModel,
                     orderColumn, orderDirection]
            ],
            where: {
                ...globalSearchWhereLike,
            },
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des statut ventes",
            result: {
                data: result.rows,
                totalRecords: result.count
            }
        })
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


/**
 * Permet pour recuperer  les statut vente via son id
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 12/03/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findStatutVente = async (req, res) => {
    try {
        const { ID_STATUT_VENTE } = req.params
        const statutVente = await Statut_vente.findOne({
            where: {
                ID_STATUT_VENTE
            },
        })
        if (statutVente) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Statut vente trouvee",
                result: statutVente
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Statut vente non trouvé",
            })
        }
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}

module.exports = {
    findAll,
    findStatutVente,
    updatestatutvente,

}