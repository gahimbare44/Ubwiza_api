const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Validation = require("../../class/Validation");
const { Op } = require("sequelize");
const Status_liberation = require("../../models/Status_liberation");
//const Statut_inventaire = require("../../models/Statut_inventaire")


/**
* Modifier un statut liberation via son id
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 31/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const updateStatus_liberation = async (req, res) => {

    try {
        const { ID_STATUS_LIBERATION   } = req.params;
        const { STATUT } = req.body
        const data = { ...req.body };
        const validation = new Validation(data, {
            STATUT: {
                required: true,
                length: [1, 30],
                alpha: true
            }

        }, {
            STATUT: {
                required: "Ce champ est obligatoire",
                length: "Le status ne doit pas depasser max(30 caracteres)",
                alpha: "Le status  est invalide"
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

        const status_liberation = await Status_liberation.update({
            STATUT
        }, {
            where: { ID_STATUS_LIBERATION : ID_STATUS_LIBERATION  }
        })


        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le status liberation a modifie avec succes",
            result: status_liberation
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
* Permet d'afficher les status liberation 
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 31/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search } = req.query

        const defaultSortField = "ID_STATUS_LIBERATION"
        const defaultSortDirection = "ASC"
        const sortColumns = {
            status_liberation: {
                as: "status_liberation",
                fields: {
                    ID_STATUS_LIBERATION : "ID_STATUS_LIBERATION",
                    STATUT: 'STATUT',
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
            orderColumn = sortColumns.status_liberation.fields.ID_STATUS_LIBERATION 
            sortModel = {
                model: 'status_liberation',
                as: sortColumns.status_liberation.as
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
            "ID_STATUS_LIBERATION",
            'STATUT',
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
        const result = await Status_liberation.findAndCountAll({
            offset: parseInt(first),
            order: [
                [sortModel, orderColumn, orderDirection]
            ],
            where: {
                ...globalSearchWhereLike,
            },
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des status liberation",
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
 * Permet pour recuperer  le status liberation via son id
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 31/01/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findOneStLiberation = async (req, res) => {
    try {
        const { ID_STATUS_LIBERATION  } = req.params
        const status_liberationdata = await Status_liberation.findOne({
            where: {
                ID_STATUS_LIBERATION 
            },
        })
        if (status_liberationdata) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "status liberation trouve",
                result: status_liberationdata
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "status liberation non trouvé",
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
    findOneStLiberation,
    updateStatus_liberation,

}