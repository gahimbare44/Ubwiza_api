const express = require("express");
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op, CHAR } = require("sequelize");
const Client = require("../../models/Gerer/Client_model");
const { number } = require("sharp/lib/is");
const { v4: uuidv4 } = require("uuid");



/**
 * fonction  Permet de creer un utilisateur
 * @date  17/02/2024
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Richard Ngendakumana <richardngendakumana100@gmail.com>
 */
const createClient = async (req, res) => {
  try {
    const { NOM_CLIENT, ID_CLIENT, TEL, EMAIL, ADRESSE_CLIENT } = req.body


    const data = { ...req.body, };
    const validation = new Validation(

      data,
      {
        NOM_CLIENT: {
          required: true,
          length: [1, 100],
          alpha: true,
        },
        TEL: {
          required: true,
          length: [1, 100],
          number: true,
          unique: "client,TEL"
        },

        ADRESSE_CLIENT: {
          required: true,
          length: [1, 100],
          alpha: true
        }
      }, {
      NOM_CLIENT: {
        required: "Ce champ est obligatoire",
        length: "Le nom d'utilisateur ne doit pas dépasser 100 caractères",
        alpha: "Le nom du client est invalide",
      },
      TEL: {
        required: "Ce champ est obligatoire",
        length: "Le numéro de téléphone ne doit pas dépasser 100 caractères",
        number: "Le numéro de téléphone doit être un nombre",
        unique: "Le numéro de téléphone doit être unique",
      },
      ADRESSE_CLIENT: {
        required: "Ce champ est obligatoire",
        length: "L'adresse ne doit pas dépasser 100 caractères",
        alpha: "L'adresse est invalide"
      },
    });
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

    const idClientFinal = ID_CLIENT && ID_CLIENT !== "" ? ID_CLIENT : uuidv4();
    const clientExistant = await Client.findOne({
      where: { ID_CLIENT: idClientFinal }
    });

    if (clientExistant) {
      return res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Client déjà existant",
        result: clientExistant
      });
    }
    const client = await Client.create({
      ID_CLIENT: idClientFinal,
      NOM_CLIENT,
      TEL,
      EMAIL,
      ADRESSE_CLIENT,
      IS_ASSUJETTI: 0

    })
    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "Client  a bien ete cree avec succes",
      result: client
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
 * Permet pour la modification d'un utilisateur
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */
const updateClient = async (req, res) => {

  try {
    const { ID_CLIENT } = req.params;
    const { NOM_CLIENT, TEL, ADRESSE_CLIENT } = req.body



    const data = { ...req.body, ...req.files };
    const validation = new Validation(data, {

      NOM_CLIENT: {
        required: true,
        length: [1, 100],
        alpha: true,

      },
      TEL: {
        required: true,
        length: [1, 8],
        number: true,

      },

      ADRESSE_CLIENT: {
        required: true,
        length: [1, 100],
        alpha: true
      }

    }, {
      NOM_CLIENT: {
        required: "Ce champ est obligatoire",
        length: "Le nom d'utilisateur ne doit pas depasser max(100 caracteres)",
        alpha: "Le nom du client est invalide"
      },

      TEL: {
        required: "Ce champ est obligatoire",
        length: "Le numero de telephone ne doit pas depasser max(8 chiffres)",
        number: "Le numero de telephone doit etre un nombre",

      },
      ADRESSE_CLIENT: {
        required: "Ce champ est obligatoire",
        length: "Le nom ne doit etre depasser max(100 carateres)",
        alpha: "L'adresse est invalide"
      },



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


    const clients = await Client.update(
      {
        NOM_CLIENT,
        TEL,
        ADRESSE_CLIENT,

      },
      {
        where: { ID_CLIENT: ID_CLIENT }
      })
    res.status(RESPONSE_CODES.CREATED).json({
      statusCode: RESPONSE_CODES.CREATED,
      httpStatus: RESPONSE_STATUS.CREATED,
      message: "Client a modifie avec succes",
      result: clients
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



const findAll = async (req, res) => {
  try {
    const { rows = 10, first = 0, sortField, sortOrder, search } = req.query;

    const defaultSortField = "DATE_INSERTION";
    const defaultSortDirection = "DESC";
    const sortColumns = {
      client: {
        as: "client",
        fields: {
          ID_CLIENT: 'ID_CLIENT', // Ensure ID_CLIENT is included for sorting
          NOM_CLIENT: 'NOM_CLIENT',
          TEL: 'TEL',
          ADRESSE_CLIENT: 'ADRESSE_CLIENT',
          DATE_INSERTION: 'DATE_INSERTION',
        }
      }
    };

    let orderColumn, orderDirection;

    // Sorting Logic
    let sortModel;
    if (sortField) {
      for (let key in sortColumns) {
        if (sortColumns[key].fields.hasOwnProperty(sortField)) {
          sortModel = {
            model: Client, // Ensure this is correctly set to your Sequelize model
            as: sortColumns[key].as
          }
          orderColumn = sortColumns[key].fields[sortField];
          break;
        }
      }
    }

    // Default sorting
    if (!orderColumn || !sortModel) {
      orderColumn = sortColumns.client.fields[defaultSortField];
      sortModel = {
        model: Client,
        as: sortColumns.client.as
      }
    }

    // Determine the order direction
    if (sortOrder === '1') {
      orderDirection = 'ASC';
    } else if (sortOrder === '-1') {
      orderDirection = 'DESC';
    } else {
      orderDirection = defaultSortDirection;
    }

    // Searching Logic
    const globalSearchColumns = [
      "NOM_CLIENT",
      'TEL',
      'ADRESSE_CLIENT'
    ];

    let globalSearchWhereLike = {};
    if (search && search.trim() !== "") {
      const searchWildCard = {};
      globalSearchColumns.forEach(column => {
        searchWildCard[column] = {
          [Op.substring]: search
        };
      });
      globalSearchWhereLike = {
        [Op.or]: searchWildCard
      };
    }

    // Database Query
    const result = await Client.findAndCountAll({
      limit: parseInt(rows, 10),
      offset: parseInt(first, 10),
      order: [
        [orderColumn, orderDirection]
      ],
      where: {
        ...globalSearchWhereLike,
      },
    });

    // Response
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Liste des Clients",
      result: {
        data: result.rows,
        totalRecords: result.count
      }
    });
  } catch (error) {
    console.log(error);
    res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
      message: "Erreur interne du serveur, réessayer plus tard",
    });
  }
}


/**
 * Permet pour la suppressiuon d'un utilisateur
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */
const deleteItems = async (req, res) => {
  try {
    const { ids } = req.body
    const itemsIds = JSON.parse(ids)
    await Client.destroy({
      where: {
        ID_CLIENT: {
          [Op.in]: itemsIds
        }
      }
    })
    res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS.OK,
      message: "Les Clients ont ete supprimer avec success",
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
 * Permet pour recuperer un utilisateur selon l'id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Richard Ngendakumana <richardngendakuman@gmail.com>
 * @date 11/03/2025
 */
const findOneClient = async (req, res) => {
  try {
    const { ID_CLIENT } = req.params
    const cli = await Client.findOne({
      where: {
        ID_CLIENT
      },

    })
    if (cli) {
      res.status(RESPONSE_CODES.OK).json({
        statusCode: RESPONSE_CODES.OK,
        httpStatus: RESPONSE_STATUS.OK,
        message: "Le Client",
        result: cli
      })
    } else {
      res.status(RESPONSE_CODES.NOT_FOUND).json({
        statusCode: RESPONSE_CODES.NOT_FOUND,
        httpStatus: RESPONSE_STATUS.NOT_FOUND,
        message: "Client non trouve",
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
  createClient,
  findAll,
  deleteItems,
  findOneClient,
  updateClient,

}