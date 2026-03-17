const express = require("express")
const { Op } = require("sequelize")

const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Validation = require("../../class/Validation");
const Statut_cmdaccessoires = require("../../models/Statut_cmdaccessoires");


/**
* Modifier un commandes accessoires via son id
* @param {express.Request} req
* @param {express.Response} res
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 05/02/2024
* @returns 
*/
const updateCmdeaccess = async (req, res) => {

    try {
        const { IDSTATUT_CMD_ACCESSOIRES } = req.params;
        const { DESCRIPTION } = req.body
        const data = { ...req.body };
        const validation = new Validation(data, {
            DESCRIPTION: {
                required: true,
                length: [1, 30],
                alpha: true
            }

        }, {
            DESCRIPTION: {
                required: "Ce champ est obligatoire",
                length: "La description ne doit pas depasser max(30 caracteres)",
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

        const cmdeaccess = await Statut_cmdaccessoires.update({
            DESCRIPTION
        }, {
            where: { IDSTATUT_CMD_ACCESSOIRES: IDSTATUT_CMD_ACCESSOIRES }
        })


        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Les commandes accessoires a modifie avec succes",
            result: cmdeaccess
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
* Permet d'afficher les accessoires  via son id

* @param {express.Request} req
* @param {express.Response} res
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 05/02/2024
* @returns 
*/
const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search } = req.query

        const defaultSortField = "IDSTATUT_CMD_ACCESSOIRES"
        const defaultSortDirection = "ASC"
        const sortColumns = {
            statut_cmdaccessoires: {
                as: "statut_cmdaccessoires",
                fields: {
                    IDSTATUT_CMD_ACCESSOIRES: "IDSTATUT_CMD_ACCESSOIRES",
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
            orderColumn = sortColumns.statut_cmdaccessoires.fields.IDSTATUT_CMD_ACCESSOIRES
            sortModel = {
                model: 'statut_cmdaccessoires',
                as: sortColumns.statut_cmdaccessoires.as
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
            "IDSTATUT_CMD_ACCESSOIRES",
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
        const result = await Statut_cmdaccessoires.findAndCountAll({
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
            message: "Liste des commandes accessoires",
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
 * Permet pour recuperer  les accessoires via son id
* @param {express.Request} req
* @param {express.Response} res
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 05/02/2024
* @returns 
*/
const findOneCmdeaccess = async (req, res) => {
    try {
        const { IDSTATUT_CMD_ACCESSOIRES } = req.params
        const cmdeaccess = await Statut_cmdaccessoires.findOne({
            where: {
                IDSTATUT_CMD_ACCESSOIRES
            },
        })
        if (cmdeaccess) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "commandes accessoires",
                result: cmdeaccess
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "commandes accessoires non trouvé",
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
    findOneCmdeaccess,
    updateCmdeaccess,

}